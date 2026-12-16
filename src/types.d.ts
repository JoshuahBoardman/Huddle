import type { Client, Collection } from 'discord.js';

export interface Command {
	data: SlashCommandBuilder;
	execute: (interaction: ChatInputCommandInteraction) => Promise<void>;
}

export interface Listener {
	when: string;
	run(payload: unknown, ctx: GuildContext): Promise<void>
}

// core only
export interface LoadedPlugin {
	name: string;
	version: string;
	apiVersion: number;
	description: string;

	requires: string[];      // plain strings, defaults to []
	optional: string[];
	provides: string[];
	emits: string[];

	//migrations: string[];
	//config: ConfigSchema;

	commands: Command[];
	listeners: Listener[];
	//jobs: Job[];

	//setup?(ctx: PluginContext): unknown;
	//teardown?(ctx: PluginContext): void | Promise<void>;
}

// 1. Always available: setup, teardown, jobs. Built ONCE per plugin at startup.
export interface PluginContext {
	plugin: { name: string; version: string };
	log: Logger;                  // tagged with plugin name
	db: PluginDb;                 // this plugin's tables only
	config: PluginConfig;         // config.get(guildId, key), defaults from schema
	scheduler: Scheduler;         // scheduler.at(jobName, date, { guildId, payload, key })
	notify: Notifier;             // DM / mention list / channel
	emit: Emitter;                // emit(hook, payload); only hooks in this plugin's `emits`
	services: Partial<Services>;  // only what this plugin listed in requires/optional
	client: Client;               // escape hatch
}

// 2. Something happened in a server: listeners. Built PER CALL from the base.
export interface GuildContext extends PluginContext {
	guildId: string;
	settings: Record<string, unknown>;   // this plugin's resolved config for this guild
	ui: MessageUI;                // builders only (embeds for notify)
}

// 3. A user ran a command. Built PER CALL from the base.
export interface CommandContext extends GuildContext {
	channelId: string;
	user: { id: string; timezone: string | null };
	member: GuildMember;
	ui: InteractionUI;            // MessageUI + form, confirm, success, error (bound to the interaction)
}
