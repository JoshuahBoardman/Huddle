import type { Client, Collection } from 'discord.js';

export interface Command {
	data: SlashCommandBuilder;
	execute: (interaction: ChatInputCommandInteraction) => Promise<void>;
	handleResponse?: (interaction: ResponseInteraction) => Promise<void>;
}

export declare module 'discord.js' {

	interface Client {
		commands: Collection<string, Command>
	}
}
