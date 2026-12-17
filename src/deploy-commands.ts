import { REST, Routes, type RESTPutAPIApplicationGuildCommandsResult, Collection, SlashCommandBuilder } from 'discord.js';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { LoadedPlugin } from './types.js';

const TOKEN = process.env.DISCORD_TOKEN || "";
const CLIENT_ID = process.env.CLIENT_ID || "";
const GUILD_ID = process.env.GUILD_ID || "";


//TODO: Integrate this into the startup process
//	- Build a hash from command list JSON
//	- Load and compare in a file or DB

const commands = [];


const folderPath = path.join(import.meta.dirname, '../plugins');
const pluginFolders = fs.readdirSync(folderPath);

for (const folder of pluginFolders) {
	const pluginPath = path.join(folderPath, folder);
	const pluginIndex = fs.readdirSync(pluginPath).filter((file) => file === 'index.ts')[0];

	if (!pluginIndex) continue;


	const indexPath = path.join(pluginPath, pluginIndex);
	const { plugin } = (await import(pathToFileURL(indexPath).href)) as { plugin: LoadedPlugin };

	//TODO: Add some additional checks to make sure the data shapes are correct 
	const topLevelCommand = new SlashCommandBuilder();

	topLevelCommand.setName(plugin.name);
	topLevelCommand.setDescription(plugin.description);

	for (const command of plugin.commands) {
		topLevelCommand.addSubcommand(command.data);
	}

	commands.push(topLevelCommand.toJSON());
}

// Construct and prepare an instance of the REST module
const rest = new REST().setToken(TOKEN);

// and deploy your commands!
(async () => {
	try {
		console.log(`Started refreshing ${commands.length} application (/) commands.`);

		// The put method is used to fully refresh all commands in the guild with the current set
		const data = await rest.put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), { body: commands }) as RESTPutAPIApplicationGuildCommandsResult;

		console.log(`Successfully reloaded ${data.length} application (/) commands.`);
	} catch (error) {
		// And of course, make sure you catch and log any errors!
		console.error(error);
	}
})();
