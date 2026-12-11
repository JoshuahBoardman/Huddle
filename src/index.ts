// Require the necessary discord.js classes
import { Client, Events, GatewayIntentBits, MessageFlags, Collection } from 'discord.js';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const TOKEN = process.env.DISCORD_TOKEN;

//TODO: Create config reader
//	- Should grab all core/plugin wide configs as global
//	- Should be able to add arbitrary config settings so plugins can consume them
//	- Config should live near plugins folder

//TODO: Define context core/struct (ctx)
// 	- Calling Context (User, Guild, Channel, etc...)
//	- Default Services:
//		- Should contain DB connection
//		- Should contain a logger
//		- Should contain Default UI methods.
//		- Should contain a Discord client escape hatch
//		- Error handling
//	- Should contain a Services collection for other plugins to inject their own exported services 
//		- This would be based on required or optional plugins being pressent in the plugin list.

//TODO: Define plugin struct
//	-  Name
//	- Version
//	- Required Dependencies
//	- Optional Dependencies
//	- Provided Services/Functionality
//	- Commands
//	- Event Registration 
//	- Hook Creation (MAYBE?)

//TODO: Plugins should be able to provide db migrations 
//	- They must be able to setup their own tables 
//		- Maybe this could be a specificly named file in the same folder as the index.

// TODO: Build Plugin collector 
//	- Create Command registery 
//	- SQL migrations
//	- Service/Hook/PLugin exposure for plugins that declare things other plugins call

//TODO: Build Context (ctx) builder/injector

//TODO: Define Event/Hook/Lifecycle Management (calling commands based on hooks)
// - Likely should support default lifecycles options
// - Plugins should be able to register their own hooks that other plugins can listen for
// 		- You must require the plugin that owns the hook

// Create a new client instance
const client = new Client({ intents: [GatewayIntentBits.Guilds] });


//TODO: Think about weather or not this should just be a seeprate context object??? 
client.commands = new Collection();

const foldersPath = path.join(import.meta.dirname, 'commands');
const commandFolders = fs.readdirSync(foldersPath);

for (const folder of commandFolders) {
	const commandsPath = path.join(foldersPath, folder);
	const commandFiles = fs.readdirSync(commandsPath).filter((file) => file.endsWith('.ts'));
	for (const file of commandFiles) {
		const filePath = path.join(commandsPath, file);

		const { default: command } = await import(pathToFileURL(filePath).href);

		// Set a new item in the Collection with the key as the command name and the value as the exported module
		if ('data' in command && 'execute' in command) {
			client.commands.set(command.data.name, command);
		} else {
			console.log(`[WARNING] The command at ${filePath} is missing a required "data" or "execute" property.`);
		}
	}
}

client.on(Events.InteractionCreate, async (interaction) => {
	if (!interaction.isChatInputCommand()) return;
	const command = interaction.client.commands.get(interaction.commandName);

	if (!command) {
		console.error(`No command matching ${interaction.commandName} was found.`);
		return;
	}

	try {
		await command.execute(interaction);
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
	console.log(`Ready! Logged in as ${readyClient.user.tag}`);
});

//TODO: Create a block of points where the plugins can hook into the discord cycle 
//	- This will essentially be the comand handler.
//	- Each command will specify one of these hooks. 


// Log in to Discord with your client's token
client.login(TOKEN);
