// Require the necessary discord.js classes
import { Client, Events, GatewayIntentBits, MessageFlags, Collection, SlashCommandBuilder, ChatInputCommandInteraction, AutocompleteInteraction } from 'discord.js';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Command, LoadedPlugin, CommandContext } from './types.d.ts';


//TODO: move to types
export interface CommandLeaf {
	run(interaction: ChatInputCommandInteraction/*, ctx: CommandContext*/): Promise<void>;
	autocomplete?(interaction: AutocompleteInteraction, ctx: CommandContext): Promise<void>;
}

const TOKEN = process.env.DISCORD_TOKEN;
// Create a new client instance
const client = new Client({ intents: [GatewayIntentBits.Guilds] });

const plugins: Collection<string, LoadedPlugin> = new Collection();
const commands = new Collection<string, {
	data: SlashCommandBuilder;           // for registration
	routes: Collection<string, CommandLeaf>;    // "ping" or "reminder/add" → leaf
}>();



const folderPath = path.join(import.meta.dirname, '../plugins');
const pluginFolders = fs.readdirSync(folderPath);

for (const folder of pluginFolders) {
	const pluginPath = path.join(folderPath, folder);
	const pluginIndex = fs.readdirSync(pluginPath).filter((file) => file === 'index.ts')[0];

	if (!pluginIndex) continue;


	const indexPath = path.join(pluginPath, pluginIndex);
	const { plugin } = (await import(pathToFileURL(indexPath).href)) as { plugin: LoadedPlugin };

	//	console.log(plugin.name);
	//TODO: We need to map the plugin SDK type (which contains optional fields) to the non optional core version.
	plugins.set(plugin.name, plugin);
	//TODO: Add plugin loading checks
}

//TODO: Will need to update to handle nested sub commands and options
for (const [_, plugin] of plugins) {

	if (!plugin) continue;

	const topLevelCommand = {
		data: new SlashCommandBuilder(),
		routes: new Collection<string, CommandLeaf>()
	}

	topLevelCommand.data.setName(plugin.name);
	topLevelCommand.data.setDescription(plugin.description);

	for (const command of plugin.commands) {
		topLevelCommand.data.addSubcommand((sub) => {
			command.data(sub);

			const leaf = { run: command.run }
			topLevelCommand.routes.set(sub.name, leaf)
			return sub
		});
	}
	commands.set(plugin.name, topLevelCommand);
}

//NOTE: Event routing/handling
client.on(Events.InteractionCreate, async (interaction) => {
	if (!interaction.isChatInputCommand()) return;
	const command = commands.get(interaction.commandName);

	if (!command) {
		console.error(`No command matching ${interaction.commandName} was found.`);
		return;
	}

	console.log(interaction.commandName);

	const subcommandName = interaction.options.getSubcommand();
	const subcommand = command.routes.get(subcommandName);
	if (!subcommand) {
		console.error(`No subcommand matching ${subcommandName} was found for ${interaction.commandName}`);
		return;
	}

	try {
		await subcommand.run(interaction,);

	} catch (error) {
		console.error(error);
		if (interaction.replied || interaction.deferred) {
			await interaction.followUp({
				content: 'There was an error while executing this command!',
				flags: MessageFlags.Ephemeral,
			});
		} else {
			await interaction.reply({
				content: 'There was an error while executing this command!',
				flags: MessageFlags.Ephemeral,
			});
		}
	}
});

// When the client is ready, run this code (only once).
// The distinction between `client: Client<boolean>` and `readyClient: Client<true>` is important for TypeScript developers.
// It makes some properties non-nullable.
client.once(Events.ClientReady, (readyClient) => {
	console.log(`Ready! Logged in as ${readyClient.user.tag} `);
});

//TODO: Create a block of points where the plugins can hook into the discord cycle 
//	- This will essentially be the comand handler.
//	- Each command will specify one of these hooks. 


// Log in to Discord with your client's token
client.login(TOKEN);
