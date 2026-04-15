// Git commands database with explanations

const gitCommands = {
    // Basic commands
    'init': {
        category: 'basic',
        difficulty: 'basic',
        description: 'Initialize a new Git repository',
        explanation: 'Creates a new .git directory in your project, turning it into a Git repository.',
        steps: [
            {
                title: 'Creates .git directory',
                description: 'Git creates a hidden .git folder that stores all repository metadata, history, and configuration.'
            },
            {
                title: 'Sets up initial branch',
                description: 'Creates the default branch (usually "main" or "master") ready for your first commit.'
            }
        ],
        flags: [],
        mistakes: [
            {
                title: 'Running init in wrong directory',
                description: 'Make sure you\'re in your project root directory',
                solution: 'cd /path/to/your/project && git init'
            }
        ],
        related: ['clone', 'status']
    },

    'clone': {
        category: 'basic',
        difficulty: 'basic',
        description: 'Clone a repository into a new directory',
        explanation: 'Downloads a complete copy of a remote repository, including all files, branches, and commit history.',
        steps: [
            {
                title: 'Downloads repository',
                description: 'Fetches all files, commits, branches, and tags from the remote repository.'
            },
            {
                title: 'Creates local directory',
                description: 'Creates a new folder with the repository name and initializes it as a Git repo.'
            },
            {
                title: 'Sets up remote tracking',
                description: 'Configures "origin" as the default remote and sets up branch tracking.'
            }
        ],
        flags: [
            { flag: '--depth <n>', description: 'Create a shallow clone with only the last n commits' },
            { flag: '--branch <name>', description: 'Clone specific branch instead of default' },
            { flag: '--single-branch', description: 'Clone only one branch' }
        ],
        related: ['init', 'pull', 'fetch']
    },

    'add': {
        category: 'basic',
        difficulty: 'basic',
        description: 'Add file contents to the staging area',
        explanation: 'Stages changes for the next commit. Files must be staged before they can be committed.',
        steps: [
            {
                title: 'Stages changes',
                description: 'Marks modified/new files to be included in the next commit.',
                code: 'git add file.txt'
            },
            {
                title: 'Updates index',
                description: 'Git updates the staging area (index) with the current state of specified files.'
            }
        ],
        flags: [
            { flag: '-A, --all', description: 'Stage all changes (new, modified, deleted)' },
            { flag: '-u, --update', description: 'Stage modified and deleted files only' },
            { flag: '-p, --patch', description: 'Interactively choose hunks to stage' }
        ],
        related: ['commit', 'status', 'reset']
    },

    'commit': {
        category: 'basic',
        difficulty: 'basic',
        description: 'Record changes to the repository',
        explanation: 'Creates a snapshot of staged changes with a descriptive message. This is a permanent record in your project history.',
        steps: [
            {
                title: 'Creates snapshot',
                description: 'Git creates a commit object containing all staged changes.',
                code: 'git commit -m "Add feature"'
            },
            {
                title: 'Generates hash',
                description: 'Assigns a unique SHA-1 hash to identify this commit.'
            },
            {
                title: 'Updates branch pointer',
                description: 'Moves the current branch pointer to the new commit.'
            }
        ],
        flags: [
            { flag: '-m <message>', description: 'Set commit message inline' },
            { flag: '-a, --all', description: 'Automatically stage all modified files' },
            { flag: '--amend', description: 'Modify the most recent commit' },
            { flag: '--no-edit', description: 'Use previous commit message when amending' }
        ],
        related: ['add', 'push', 'log']
    },

    // Branching
    'branch': {
        category: 'branching',
        difficulty: 'basic',
        description: 'List, create, or delete branches',
        explanation: 'Manages branches in your repository. Branches allow you to work on different features independently.',
        steps: [
            {
                title: 'Creates branch pointer',
                description: 'Creates a new branch reference pointing to the current commit.',
                code: 'git branch feature-name'
            },
            {
                title: 'Does not switch',
                description: 'Note: This only creates the branch, it doesn\'t switch to it. Use checkout or switch.'
            }
        ],
        flags: [
            { flag: '-d, --delete', description: 'Delete a branch (safe)' },
            { flag: '-D', description: 'Force delete a branch' },
            { flag: '-m, --move', description: 'Rename a branch' },
            { flag: '-a, --all', description: 'List both local and remote branches' }
        ],
        related: ['checkout', 'switch', 'merge']
    },

    'checkout': {
        category: 'branching',
        difficulty: 'basic',
        description: 'Switch branches or restore files',
        explanation: 'Changes your working directory to match a different branch or commit. Can also restore files.',
        steps: [
            {
                title: 'Updates HEAD',
                description: 'Moves HEAD pointer to the specified branch or commit.',
                code: 'git checkout main'
            },
            {
                title: 'Updates working directory',
                description: 'Replaces files in your working directory with versions from the target branch.'
            },
            {
                title: 'Stages changes',
                description: 'Updates the staging area to match the new branch.'
            }
        ],
        flags: [
            { flag: '-b <branch>', description: 'Create and checkout new branch' },
            { flag: '--', description: 'Separate branch names from file paths' }
        ],
        mistakes: [
            {
                title: 'Uncommitted changes conflict',
                description: 'Cannot checkout if you have uncommitted changes that would be overwritten',
                solution: 'Commit your changes or use git stash first'
            }
        ],
        related: ['switch', 'branch', 'stash']
    },

    // Merging & Rebasing
    'merge': {
        category: 'merging',
        difficulty: 'intermediate',
        description: 'Join two or more development histories together',
        explanation: 'Combines changes from different branches. Creates a merge commit if there are conflicts or non-fast-forward changes.',
        steps: [
            {
                title: 'Finds common ancestor',
                description: 'Git identifies the common commit between the two branches.',
                code: 'git merge feature-branch'
            },
            {
                title: 'Combines changes',
                description: 'Applies changes from both branches, creating a new merge commit if needed.'
            },
            {
                title: 'Resolves conflicts',
                description: 'If there are conflicts, you must resolve them manually and commit.'
            }
        ],
        flags: [
            { flag: '--no-ff', description: 'Always create a merge commit (no fast-forward)' },
            { flag: '--squash', description: 'Combine all commits into one before merging' },
            { flag: '--abort', description: 'Cancel merge and return to pre-merge state' }
        ],
        mistakes: [
            {
                title: 'Merging with uncommitted changes',
                description: 'Can cause conflicts or unexpected results',
                solution: 'Commit or stash changes before merging'
            }
        ],
        related: ['rebase', 'cherry-pick', 'branch']
    },

    'rebase': {
        category: 'merging',
        difficulty: 'advanced',
        description: 'Reapply commits on top of another base',
        explanation: 'Moves or combines commits by applying them on top of another branch. Creates a linear history.',
        steps: [
            {
                title: 'Finds common ancestor',
                description: 'Identifies where your branch diverged from the target.',
                code: 'git rebase main'
            },
            {
                title: 'Temporarily saves commits',
                description: 'Stores your commits in a temporary area.'
            },
            {
                title: 'Applies target commits',
                description: 'Fast-forwards to the latest commit on the target branch.'
            },
            {
                title: 'Replays your commits',
                description: 'Reapplies your commits one by one on top of the target.'
            }
        ],
        flags: [
            { flag: '-i, --interactive', description: 'Interactively edit, reorder, or squash commits' },
            { flag: '--onto <branch>', description: 'Rebase onto a different branch' },
            { flag: '--continue', description: 'Continue after resolving conflicts' },
            { flag: '--abort', description: 'Cancel rebase and return to original state' }
        ],
        mistakes: [
            {
                title: 'Rebasing published commits',
                description: 'Never rebase commits that have been pushed to a shared repository',
                solution: 'Only rebase local commits that haven\'t been shared'
            },
            {
                title: 'Complex conflicts',
                description: 'Rebase can create conflicts for each commit',
                solution: 'Resolve conflicts step by step, or use --abort to cancel'
            }
        ],
        related: ['merge', 'cherry-pick', 'reset']
    },

    // Undoing
    'reset': {
        category: 'undoing',
        difficulty: 'intermediate',
        description: 'Reset current HEAD to specified state',
        explanation: 'Moves the current branch pointer to a different commit. Can modify staging area and working directory.',
        steps: [
            {
                title: 'Moves branch pointer',
                description: 'Moves HEAD and current branch to the specified commit.',
                code: 'git reset HEAD~1'
            },
            {
                title: 'Updates staging/working (depends on mode)',
                description: 'Behavior depends on --soft, --mixed, or --hard flags.'
            }
        ],
        flags: [
            { flag: '--soft', description: 'Keep changes in staging area and working directory' },
            { flag: '--mixed', description: 'Keep changes in working directory only (default)' },
            { flag: '--hard', description: 'Discard all changes (DANGEROUS)' }
        ],
        mistakes: [
            {
                title: 'Using --hard without backup',
                description: 'Permanently deletes uncommitted changes',
                solution: 'Always commit or stash important work before using --hard'
            }
        ],
        related: ['revert', 'checkout', 'reflog']
    },

    'revert': {
        category: 'undoing',
        difficulty: 'intermediate',
        description: 'Create a new commit that undoes a previous commit',
        explanation: 'Safely undoes changes by creating a new commit that reverses a previous commit. Preserves history.',
        steps: [
            {
                title: 'Analyzes commit',
                description: 'Examines the changes made in the target commit.',
                code: 'git revert abc123'
            },
            {
                title: 'Creates inverse changes',
                description: 'Generates changes that undo the target commit.'
            },
            {
                title: 'Creates new commit',
                description: 'Makes a new commit with the inverse changes.'
            }
        ],
        flags: [
            { flag: '--no-commit', description: 'Apply changes without committing' },
            { flag: '-n', description: 'Same as --no-commit' }
        ],
        related: ['reset', 'cherry-pick']
    },

    // Remote
    'push': {
        category: 'remote',
        difficulty: 'basic',
        description: 'Update remote refs along with associated objects',
        explanation: 'Uploads local commits to a remote repository. Makes your changes available to others.',
        steps: [
            {
                title: 'Connects to remote',
                description: 'Establishes connection to the remote repository.',
                code: 'git push origin main'
            },
            {
                title: 'Checks for conflicts',
                description: 'Verifies that your commits can be fast-forwarded on the remote.'
            },
            {
                title: 'Uploads commits',
                description: 'Sends your new commits to the remote repository.'
            },
            {
                title: 'Updates remote branch',
                description: 'Moves the remote branch pointer to your latest commit.'
            }
        ],
        flags: [
            { flag: '-u, --set-upstream', description: 'Set up tracking for the branch' },
            { flag: '--force, -f', description: 'Force push (DANGEROUS - overwrites remote)' },
            { flag: '--all', description: 'Push all branches' },
            { flag: '--tags', description: 'Push all tags' }
        ],
        mistakes: [
            {
                title: 'Force pushing to shared branches',
                description: 'Overwrites other people\'s work',
                solution: 'Never force push to main/shared branches'
            }
        ],
        related: ['pull', 'fetch', 'push']
    },

    'pull': {
        category: 'remote',
        difficulty: 'basic',
        description: 'Fetch and integrate with another repository',
        explanation: 'Downloads changes from remote and merges them into your current branch. Equivalent to fetch + merge.',
        steps: [
            {
                title: 'Fetches changes',
                description: 'Downloads new commits from the remote repository.',
                code: 'git pull origin main'
            },
            {
                title: 'Merges automatically',
                description: 'Automatically merges remote changes into your current branch.'
            }
        ],
        flags: [
            { flag: '--rebase', description: 'Rebase instead of merge' },
            { flag: '--no-commit', description: 'Fetch and merge but don\'t commit' }
        ],
        related: ['fetch', 'merge', 'rebase']
    },

    'fetch': {
        category: 'remote',
        difficulty: 'basic',
        description: 'Download objects and refs from another repository',
        explanation: 'Downloads changes from remote but doesn\'t merge them. Safer than pull.',
        steps: [
            {
                title: 'Downloads commits',
                description: 'Fetches new commits, branches, and tags from remote.',
                code: 'git fetch origin'
            },
            {
                title: 'Updates remote-tracking branches',
                description: 'Updates origin/main and other remote references.'
            },
            {
                title: 'Does not modify working directory',
                description: 'Your local branches remain unchanged.'
            }
        ],
        flags: [
            { flag: '--all', description: 'Fetch all remotes' },
            { flag: '--prune', description: 'Remove remote-tracking branches that no longer exist' }
        ],
        related: ['pull', 'merge', 'rebase']
    },

    // Advanced
    'stash': {
        category: 'advanced',
        difficulty: 'intermediate',
        description: 'Stash the changes in a dirty working directory away',
        explanation: 'Temporarily saves uncommitted changes so you can work on something else.',
        steps: [
            {
                title: 'Saves changes',
                description: 'Stores modified tracked files and staged changes.',
                code: 'git stash'
            },
            {
                title: 'Cleans working directory',
                description: 'Reverts working directory to match HEAD.'
            },
            {
                title: 'Stores in stash stack',
                description: 'Adds changes to a stack that you can reapply later.'
            }
        ],
        flags: [
            { flag: 'pop', description: 'Apply stash and remove it from stack' },
            { flag: 'apply', description: 'Apply stash but keep it in stack' },
            { flag: 'list', description: 'List all stashes' },
            { flag: 'drop', description: 'Remove a specific stash' }
        ],
        related: ['checkout', 'reset']
    },

    'cherry-pick': {
        category: 'advanced',
        difficulty: 'advanced',
        description: 'Apply changes from specific commits',
        explanation: 'Copies a commit from one branch and applies it to your current branch.',
        steps: [
            {
                title: 'Identifies commit',
                description: 'Finds the specified commit by its hash.',
                code: 'git cherry-pick abc123'
            },
            {
                title: 'Applies changes',
                description: 'Applies the changes from that commit to your current branch.'
            },
            {
                title: 'Creates new commit',
                description: 'Makes a new commit with the same changes (different hash).'
            }
        ],
        flags: [
            { flag: '--no-commit', description: 'Apply changes without committing' },
            { flag: '--continue', description: 'Continue after resolving conflicts' }
        ],
        related: ['rebase', 'merge']
    },

    'log': {
        category: 'basic',
        difficulty: 'basic',
        description: 'Show commit logs',
        explanation: 'Displays the commit history of your repository.',
        steps: [
            {
                title: 'Shows commit history',
                description: 'Lists commits in reverse chronological order.',
                code: 'git log'
            }
        ],
        flags: [
            { flag: '--oneline', description: 'Show each commit on one line' },
            { flag: '--graph', description: 'Show ASCII graph of branch structure' },
            { flag: '--all', description: 'Show all branches' },
            { flag: '-n <number>', description: 'Limit number of commits shown' }
        ],
        related: ['show', 'diff', 'reflog']
    }
};