// Git command parser

const GitParser = {
    parse(commandString) {
        const trimmed = commandString.trim();
        
        // Remove leading 'git' if present
        const withoutGit = trimmed.startsWith('git ') 
            ? trimmed.substring(4).trim() 
            : trimmed;

        // Split into parts
        const parts = this.splitCommand(withoutGit);
        
        if (parts.length === 0) {
            return null;
        }

        const command = parts[0];
        const args = parts.slice(1);

        // Parse flags and arguments
        const parsed = {
            command: command,
            subcommand: null,
            flags: [],
            arguments: [],
            raw: commandString
        };

        // Extract flags and arguments
        for (let i = 0; i < args.length; i++) {
            const arg = args[i];
            
            if (arg.startsWith('--')) {
                // Long flag
                const equalIndex = arg.indexOf('=');
                if (equalIndex > -1) {
                    parsed.flags.push({
                        name: arg.substring(0, equalIndex),
                        value: arg.substring(equalIndex + 1)
                    });
                } else {
                    parsed.flags.push({
                        name: arg,
                        value: true
                    });
                }
            } else if (arg.startsWith('-') && arg.length > 1 && !this.isNumber(arg)) {
                // Short flag(s)
                const flags = arg.substring(1).split('');
                flags.forEach(f => {
                    parsed.flags.push({
                        name: `-${f}`,
                        value: true
                    });
                });
            } else {
                // Regular argument
                parsed.arguments.push(arg);
            }
        }

        // Check if first argument might be a subcommand
        if (parsed.arguments.length > 0 && this.isSubcommand(command, parsed.arguments[0])) {
            parsed.subcommand = parsed.arguments[0];
            parsed.arguments = parsed.arguments.slice(1);
        }

        return parsed;
    },

    splitCommand(str) {
        // Split by spaces but respect quotes
        const parts = [];
        let current = '';
        let inQuotes = false;
        let quoteChar = null;

        for (let i = 0; i < str.length; i++) {
            const char = str[i];
            
            if ((char === '"' || char === "'") && !inQuotes) {
                inQuotes = true;
                quoteChar = char;
            } else if (char === quoteChar && inQuotes) {
                inQuotes = false;
                quoteChar = null;
            } else if (char === ' ' && !inQuotes) {
                if (current) {
                    parts.push(current);
                    current = '';
                }
            } else {
                current += char;
            }
        }

        if (current) {
            parts.push(current);
        }

        return parts;
    },

    isNumber(str) {
        return /^-?\d+$/.test(str);
    },

    isSubcommand(command, arg) {
        const subcommands = {
            'branch': ['--delete', '--move', '--list'],
            'stash': ['list', 'show', 'pop', 'apply', 'drop', 'clear', 'push'],
            'remote': ['add', 'remove', 'rename', 'show', 'prune'],
            'config': ['--list', '--get', '--set', '--unset'],
            'log': ['--oneline', '--graph'],
            'reset': ['--soft', '--mixed', '--hard']
        };

        return subcommands[command] && !arg.startsWith('-');
    },

    getCommandInfo(parsed) {
        if (!parsed) return null;

        const baseCommand = gitCommands[parsed.command];
        if (!baseCommand) return null;

        return {
            ...baseCommand,
            parsed: parsed
        };
    },

    formatCommand(parsed) {
        if (!parsed) return '';

        let formatted = `git ${parsed.command}`;
        
        if (parsed.subcommand) {
            formatted += ` ${parsed.subcommand}`;
        }

        parsed.flags.forEach(flag => {
            formatted += ` ${flag.name}`;
            if (flag.value !== true) {
                formatted += `=${flag.value}`;
            }
        });

        parsed.arguments.forEach(arg => {
            formatted += ` ${arg}`;
        });

        return formatted;
    },

    getSuggestions(input) {
        const suggestions = [];
        const lowerInput = input.toLowerCase().replace(/^git\s+/, '');

        // Suggest commands
        Object.keys(gitCommands).forEach(cmd => {
            if (cmd.toLowerCase().startsWith(lowerInput)) {
                suggestions.push({
                    command: `git ${cmd}`,
                    description: gitCommands[cmd].description
                });
            }
        });

        // Common command combinations
        const commonCommands = [
            { command: 'git status', description: 'Show working tree status' },
            { command: 'git add .', description: 'Stage all changes' },
            { command: 'git commit -m "message"', description: 'Commit with message' },
            { command: 'git push origin main', description: 'Push to main branch' },
            { command: 'git pull origin main', description: 'Pull from main branch' },
            { command: 'git checkout -b feature', description: 'Create and switch to new branch' },
            { command: 'git merge feature', description: 'Merge feature branch' },
            { command: 'git rebase -i HEAD~3', description: 'Interactive rebase last 3 commits' },
            { command: 'git reset --soft HEAD~1', description: 'Undo last commit, keep changes' },
            { command: 'git stash', description: 'Stash current changes' },
            { command: 'git log --oneline --graph', description: 'Show commit graph' },
            { command: 'git cherry-pick abc123', description: 'Apply specific commit' }
        ];

        commonCommands.forEach(item => {
            if (item.command.toLowerCase().includes(lowerInput)) {
                suggestions.push(item);
            }
        });

        return suggestions.slice(0, 8); // Return top 8 suggestions
    }
};