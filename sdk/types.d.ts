import type {
	SlashCommandSubcommandBuilder,
	ChatInputCommandInteraction,
	AutocompleteInteraction,
	GuildMember
} from "discord.js";

export type {
	SlashCommandSubcommandBuilder,
	ChatInputCommandInteraction,
	AutocompleteInteraction,
} from "discord.js";


// 1. Always available: setup, teardown, jobs. Built ONCE per plugin at startup.
export interface PluginContext {
	plugin: { name: string; version: string };
	//	log: Logger;                  // tagged with plugin name
	//	db: PluginDb;                 // this plugin's tables only
	//	config: PluginConfig;         // config.get(guildId, key), defaults from schema
	//	scheduler: Scheduler;         // scheduler.at(jobName, date, { guildId, payload, key })
	//	notify: Notifier;             // DM / mention list / channel
	//	emit: Emitter;                // emit(hook, payload); only hooks in this plugin's `emits`
	//	services: Partial<Services>;  // only what this plugin listed in requires/optional
	//	client: Client;               // escape hatch
}

// 2. Something happened in a server: listeners. Built PER CALL from the base.
export interface GuildContext extends PluginContext {
	guildId: string;
	settings: Record<string, unknown>;   // this plugin's resolved config for this guild
	//	ui: MessageUI;                // builders only (embeds for notify)
}

// 3. A user ran a command. Built PER CALL from the base.
export interface CommandContext extends GuildContext {
	channelId: string;
	user: { id: string; timezone: string | null };
	member: GuildMember;
	//ui: InteractionUI;            // MessageUI + form, confirm, success, error (bound to the interaction)
}


// SDK (minimal)
export interface Plugin {
	name: string;
	version: string;
	apiVersion: 1;
	description: string;

	requires?: string[];
	optional?: string[];
	provides?: string[];
	emits?: string[];

	//migrations?: string[];
	//config?: ConfigSchema; TODO: Define
	commands?: Command[];
	listeners?: Listener[];
	//jobs?: Job[];

	setup?(ctx: PluginContext): Record<string, object> | void | Promise<Record<string, object> | void>;
	teardown?(ctx: PluginContext): void | Promise<void>;
}

export interface Command {
	data: (sub: SlashCommandSubcommandBuilder) => SlashCommandSubcommandBuilder;
	permission?: "everyone" | "mod" | "admin";
	run(interaction: ChatInputCommandInteraction, ctx: CommandContext): Promise<void>;
	//	autocomplete?(interaction: AutocompleteInteraction, ctx: CommandContext): Promise<void>;
}

export interface Listener {
	when: string;
	run(payload: any, ctx: GuildContext): Promise<void>;
}

/*export interface Job {
	name: string;
	when: string;
	missed?: "run" | "skip";
	run(ctx: PluginContext): Promise<void>;
}*/

export function definePlugin(plugin: Plugin): Plugin {
	return plugin;
}
