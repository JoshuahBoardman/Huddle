import type {
	SlashCommandSubcommandBuilder,
	ChatInputCommandInteraction,
	AutocompleteInteraction,
	PluginContext,
	CommandContext,
	GuildContext,
	Plugin
} from "../../sdk/types.js";

export const plugin: Plugin = {
	name: "utility",
	version: "0.5",
	apiVersion: 1,
	description: "This has utilities for bot management",
	requires: [],
	optional: [],
	provides: [],
	emits: [],
	commands: [
		{
			name: ping
			data: (sub) => sub.setName('ping').setDescription('Replies with pong'),
			run: async (interaction, ctx) => {
				await interaction.reply('Pong!');
			}
		},
	],
	listeners: []
}


