// Main application logic

class GitVisualizer {
    constructor() {
        this.currentView = 'before';
        this.currentCommand = null;
        
        this.initializeElements();
        this.attachEventListeners();
        this.loadQuickReference();
        this.showInitialSuggestions();
    }

    initializeElements() {
        this.commandInput = document.getElementById('commandInput');
        this.explainBtn = document.getElementById('explainBtn');
        this.suggestionsContainer = document.getElementById('suggestions');
        this.resultSection = document.getElementById('resultSection');
        
        // Result elements
        this.parsedCommand = document.getElementById('parsedCommand');
        this.quickSummary = document.getElementById('quickSummary');
        this.difficultyBadge = document.getElementById('difficultyBadge');
        this.beforeGraph = document.getElementById('beforeGraph');
        this.afterGraph = document.getElementById('afterGraph');
        this.stepsContainer = document.getElementById('stepsContainer');
        this.flagsContainer = document.getElementById('flagsContainer');
        this.flagsCard = document.getElementById('flagsCard');
        this.mistakesContainer = document.getElementById('mistakesContainer');
        this.mistakesCard = document.getElementById('mistakesCard');
        this.relatedContainer = document.getElementById('relatedContainer');
        this.visualContainer = document.getElementById('visualContainer');
        
        // Practice
        this.practiceInput = document.getElementById('practiceInput');
        this.terminalOutput = document.getElementById('terminalOutput');
    }

    attachEventListeners() {
        // Explain button
        this.explainBtn.addEventListener('click', () => this.explainCommand());
        
        // Enter key
        this.commandInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.explainCommand();
            }
        });

        // Input suggestions
        this.commandInput.addEventListener('input', () => {
            this.updateSuggestions();
        });

        // View toggle
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.currentView = btn.dataset.view;
                document.querySelectorAll('.view-btn').forEach(b => {
                    b.classList.toggle('active', b === btn);
                });
                this.updateVisualization();
            });
        });

        // Reference tabs
        document.querySelectorAll('.ref-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                this.switchReferenceTab(tab.dataset.category);
            });
        });

        // Scenario cards
        document.querySelectorAll('.scenario-card').forEach(card => {
            card.addEventListener('click', () => {
                const code = card.querySelector('code').textContent;
                this.commandInput.value = code;
                this.explainCommand();
                this.scrollToTop();
            });
        });

        // Practice terminal
        this.practiceInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.executePracticeCommand();
            }
        });
    }

    showInitialSuggestions() {
        const common = [
            'git commit -m "message"',
            'git rebase -i HEAD~3',
            'git reset --soft HEAD~1',
            'git merge feature',
            'git cherry-pick abc123',
            'git stash',
            'git log --graph --oneline'
        ];

        this.suggestionsContainer.innerHTML = common.map(cmd => 
            `<span class="suggestion-chip">${cmd}</span>`
        ).join('');

        this.suggestionsContainer.querySelectorAll('.suggestion-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                this.commandInput.value = chip.textContent;
                this.explainCommand();
            });
        });
    }

    updateSuggestions() {
        const input = this.commandInput.value;
        if (!input) {
            this.showInitialSuggestions();
            return;
        }

        const suggestions = GitParser.getSuggestions(input);
        
        if (suggestions.length === 0) {
            this.suggestionsContainer.innerHTML = '';
            return;
        }

        this.suggestionsContainer.innerHTML = suggestions.map(sug => 
            `<span class="suggestion-chip" title="${sug.description}">${sug.command}</span>`
        ).join('');

        this.suggestionsContainer.querySelectorAll('.suggestion-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                this.commandInput.value = chip.textContent;
                this.explainCommand();
            });
        });
    }

    explainCommand() {
        const input = this.commandInput.value.trim();
        if (!input) {
            alert('Please enter a Git command');
            return;
        }

        const parsed = GitParser.parse(input);
        if (!parsed) {
            alert('Could not parse command');
            return;
        }

        const commandInfo = GitParser.getCommandInfo(parsed);
        if (!commandInfo) {
            alert(`Command "${parsed.command}" not found in database. Try: status, commit, merge, rebase, etc.`);
            return;
        }

        this.currentCommand = { parsed, info: commandInfo };
        this.displayExplanation();
        this.resultSection.style.display = 'block';
        this.scrollToResults();
    }

    displayExplanation() {
        const { parsed, info } = this.currentCommand;

        // Command display
        this.parsedCommand.textContent = GitParser.formatCommand(parsed);
        
        // Difficulty badge
        this.difficultyBadge.textContent = info.difficulty.charAt(0).toUpperCase() + info.difficulty.slice(1);
        this.difficultyBadge.className = `difficulty-badge ${info.difficulty}`;

        // Quick summary
        this.quickSummary.innerHTML = `
            <strong>${info.description}</strong><br>
            ${info.explanation}
        `;

        // Steps
        this.displaySteps(info.steps);

        // Flags
        if (info.flags && info.flags.length > 0) {
            this.displayFlags(info.flags);
            this.flagsCard.style.display = 'block';
        } else {
            this.flagsCard.style.display = 'none';
        }

        // Mistakes
        if (info.mistakes && info.mistakes.length > 0) {
            this.displayMistakes(info.mistakes);
            this.mistakesCard.style.display = 'block';
        } else {
            this.mistakesCard.style.display = 'none';
        }

        // Related commands
        this.displayRelated(info.related);

        // Visualization
        this.updateVisualization();

        // Practice
        this.setupPractice();
    }

    displaySteps(steps) {
        this.stepsContainer.innerHTML = steps.map((step, index) => `
            <div class="step-item">
                <div class="step-number">${index + 1}</div>
                <div class="step-content">
                    <div class="step-title">${step.title}</div>
                    <div class="step-description">${step.description}</div>
                    ${step.code ? `<div class="step-code">$ ${step.code}</div>` : ''}
                </div>
            </div>
        `).join('');
    }

    displayFlags(flags) {
        this.flagsContainer.innerHTML = flags.map(flag => `
            <div class="flag-item">
                <div class="flag-name">${flag.flag}</div>
                <div class="flag-description">${flag.description}</div>
            </div>
        `).join('');
    }

    displayMistakes(mistakes) {
        this.mistakesContainer.innerHTML = mistakes.map(mistake => `
            <div class="mistake-item">
                <div class="mistake-title">${mistake.title}</div>
                <div class="mistake-description">${mistake.description}</div>
                ${mistake.solution ? `<div class="mistake-solution">✓ Solution: ${mistake.solution}</div>` : ''}
            </div>
        `).join('');
    }

    displayRelated(related) {
        if (!related || related.length === 0) {
            this.relatedContainer.innerHTML = '<p style="color: var(--text-secondary);">No related commands</p>';
            return;
        }

        this.relatedContainer.innerHTML = related.map(cmd => {
            const cmdInfo = gitCommands[cmd];
            if (!cmdInfo) return '';
            
            return `
                <div class="related-command" data-command="${cmd}">
                    <div class="related-command-name">git ${cmd}</div>
                    <div class="related-command-desc">${cmdInfo.description}</div>
                </div>
            `;
        }).join('');

        this.relatedContainer.querySelectorAll('.related-command').forEach(el => {
            el.addEventListener('click', () => {
                this.commandInput.value = `git ${el.dataset.command}`;
                this.explainCommand();
                this.scrollToTop();
            });
        });
    }

    updateVisualization() {
        if (!this.currentCommand) return;

        const command = GitParser.formatCommand(this.currentCommand.parsed);

        if (this.currentView === 'before') {
            this.visualContainer.className = 'visual-container';
            this.beforeGraph.innerHTML = GitVisualizer.generateCommitGraph(command, 'before');
            this.beforeGraph.style.display = 'block';
            this.afterGraph.style.display = 'none';
        } else if (this.currentView === 'after') {
            this.visualContainer.className = 'visual-container';
            this.afterGraph.innerHTML = GitVisualizer.generateCommitGraph(command, 'after');
            this.beforeGraph.style.display = 'none';
            this.afterGraph.style.display = 'block';
        } else {
            this.visualContainer.className = 'visual-container both';
            this.beforeGraph.innerHTML = GitVisualizer.generateCommitGraph(command, 'before');
            this.afterGraph.innerHTML = GitVisualizer.generateCommitGraph(command, 'after');
            this.beforeGraph.style.display = 'block';
            this.afterGraph.style.display = 'block';
        }
    }

    setupPractice() {
        const { parsed } = this.currentCommand;
        this.terminalOutput.innerHTML = `
            <div style="color: var(--text-secondary);">
                # Interactive practice mode<br>
                # Try the command yourself!<br>
                # Type: ${GitParser.formatCommand(parsed)}<br>
                <br>
            </div>
        `;
    }

    executePracticeCommand() {
        const input = this.practiceInput.value.trim();
        if (!input) return;

        const output = `<div style="color: var(--success-color);">$ ${input}</div>`;
        this.terminalOutput.innerHTML += output;

        // Simulate response
        setTimeout(() => {
            const response = this.simulateGitResponse(input);
            this.terminalOutput.innerHTML += `<div style="margin-bottom: 10px;">${response}</div>`;
            this.practiceInput.value = '';
            this.terminalOutput.scrollTop = this.terminalOutput.scrollHeight;
        }, 100);
    }

    simulateGitResponse(command) {
        if (command.includes('status')) {
            return `On branch main\nYour branch is up to date with 'origin/main'.\n\nnothing to commit, working tree clean`;
        } else if (command.includes('commit')) {
            return `[main abc1234] Commit message\n 1 file changed, 1 insertion(+)`;
        } else if (command.includes('log')) {
            return `abc1234 Latest commit\ndef5678 Previous commit`;
        } else {
            return `Command executed successfully (simulated)`;
        }
    }

    loadQuickReference() {
        this.switchReferenceTab('basic');
    }

    switchReferenceTab(category) {
        // Update active tab
        document.querySelectorAll('.ref-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.category === category);
        });

        // Get commands for category
        const commands = Object.entries(gitCommands)
            .filter(([_, info]) => info.category === category)
            .map(([cmd, info]) => ({ cmd, ...info }));

        // Display commands
        const content = document.getElementById('referenceContent');
        content.innerHTML = commands.map(item => `
            <div class="ref-command" data-command="${item.cmd}">
                <div class="ref-command-text">
                    <div class="ref-command-code">git ${item.cmd}</div>
                    <div class="ref-command-desc">${item.description}</div>
                </div>
                <div class="ref-command-arrow">→</div>
            </div>
        `).join('');

        // Add click handlers
        content.querySelectorAll('.ref-command').forEach(el => {
            el.addEventListener('click', () => {
                this.commandInput.value = `git ${el.dataset.command}`;
                this.explainCommand();
                this.scrollToTop();
            });
        });
    }

    scrollToResults() {
        this.resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    scrollToTop() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    new GitVisualizer();
});