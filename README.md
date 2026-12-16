# Huddle
Discord Bot Platform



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


