// Git visualization generator

const GitVisualizer = {
    generateCommitGraph(command, state = 'before') {
        const parsed = GitParser.parse(command);
        if (!parsed) return '';

        const generators = {
            'commit': this.visualizeCommit,
            'merge': this.visualizeMerge,
            'rebase': this.visualizeRebase,
            'reset': this.visualizeReset,
            'checkout': this.visualizeCheckout,
            'branch': this.visualizeBranch,
            'cherry-pick': this.visualizeCherryPick,
            'revert': this.visualizeRevert
        };

        const generator = generators[parsed.command];
        if (generator) {
            return generator.call(this, parsed, state);
        }

        return this.visualizeDefault(parsed, state);
    },

    visualizeCommit(parsed, state) {
        if (state === 'before') {
            return this.createGraph([
                { hash: 'a1b2c3', message: 'Previous commit', labels: ['HEAD', 'main'] },
                { hash: 'd4e5f6', message: 'Earlier commit', labels: [] },
                { hash: 'g7h8i9', message: 'Initial commit', labels: [] }
            ], 'Before commit');
        } else {
            return this.createGraph([
                { hash: 'j1k2l3', message: 'New commit', labels: ['HEAD', 'main'], isNew: true },
                { hash: 'a1b2c3', message: 'Previous commit', labels: [] },
                { hash: 'd4e5f6', message: 'Earlier commit', labels: [] }
            ], 'After commit');
        }
    },

    visualizeMerge(parsed, state) {
        if (state === 'before') {
            return this.createBranchGraph([
                { branch: 'main', commits: [
                    { hash: 'a1b2c3', message: 'Main commit', labels: ['HEAD', 'main'] },
                    { hash: 'b2c3d4', message: 'Base commit', labels: [] }
                ]},
                { branch: 'feature', commits: [
                    { hash: 'f1e2d3', message: 'Feature commit 2', labels: ['feature'] },
                    { hash: 'f4e5d6', message: 'Feature commit 1', labels: [] },
                    { hash: 'b2c3d4', message: 'Base commit', labels: [], shared: true }
                ]}
            ], 'Before merge');
        } else {
            return this.createGraph([
                { hash: 'm1e2r3', message: 'Merge feature into main', labels: ['HEAD', 'main'], isNew: true, isMerge: true },
                { hash: 'a1b2c3', message: 'Main commit', labels: [] },
                { hash: 'f1e2d3', message: 'Feature commit 2', labels: ['feature'] }
            ], 'After merge');
        }
    },

    visualizeRebase(parsed, state) {
        if (state === 'before') {
            return this.createBranchGraph([
                { branch: 'main', commits: [
                    { hash: 'm1a2i3', message: 'Main latest', labels: ['main'] },
                    { hash: 'm4a5i6', message: 'Main commit', labels: [] },
                    { hash: 'b2c3d4', message: 'Base commit', labels: [] }
                ]},
                { branch: 'feature', commits: [
                    { hash: 'f1e2a3', message: 'Feature commit 2', labels: ['HEAD', 'feature'] },
                    { hash: 'f4e5a6', message: 'Feature commit 1', labels: [] },
                    { hash: 'b2c3d4', message: 'Base commit', labels: [], shared: true }
                ]}
            ], 'Before rebase');
        } else {
            return this.createGraph([
                { hash: 'f1e2a3\'', message: 'Feature commit 2', labels: ['HEAD', 'feature'], isNew: true },
                { hash: 'f4e5a6\'', message: 'Feature commit 1', labels: [], isNew: true },
                { hash: 'm1a2i3', message: 'Main latest', labels: ['main'] },
                { hash: 'm4a5i6', message: 'Main commit', labels: [] }
            ], 'After rebase (linear history)');
        }
    },

    visualizeReset(parsed, state) {
        const isSoft = parsed.flags.some(f => f.name === '--soft');
        const isHard = parsed.flags.some(f => f.name === '--hard');
        
        if (state === 'before') {
            return this.createGraph([
                { hash: 'a1b2c3', message: 'Latest commit', labels: ['HEAD', 'main'] },
                { hash: 'd4e5f6', message: 'Previous commit', labels: [] },
                { hash: 'g7h8i9', message: 'Target commit', labels: [] }
            ], 'Before reset');
        } else {
            const mode = isHard ? '--hard' : isSoft ? '--soft' : '--mixed';
            return this.createGraph([
                { hash: 'g7h8i9', message: 'Target commit', labels: ['HEAD', 'main'] },
                { hash: 'j1k2l3', message: 'Earlier commit', labels: [] }
            ], `After reset ${mode}`, 
            isHard ? 'Working directory and staging cleared' : 
            isSoft ? 'Changes kept in staging area' : 
            'Changes kept in working directory');
        }
    },

    visualizeCheckout(parsed, state) {
        if (state === 'before') {
            return this.createBranchGraph([
                { branch: 'main', commits: [
                    { hash: 'a1b2c3', message: 'Main commit', labels: ['HEAD', 'main'] }
                ]},
                { branch: 'feature', commits: [
                    { hash: 'f1e2d3', message: 'Feature commit', labels: ['feature'] }
                ]}
            ], 'Before checkout');
        } else {
            return this.createBranchGraph([
                { branch: 'main', commits: [
                    { hash: 'a1b2c3', message: 'Main commit', labels: ['main'] }
                ]},
                { branch: 'feature', commits: [
                    { hash: 'f1e2d3', message: 'Feature commit', labels: ['HEAD', 'feature'] }
                ]}
            ], 'After checkout (switched to feature)');
        }
    },

    visualizeBranch(parsed, state) {
        if (state === 'before') {
            return this.createGraph([
                { hash: 'a1b2c3', message: 'Current commit', labels: ['HEAD', 'main'] },
                { hash: 'd4e5f6', message: 'Previous commit', labels: [] }
            ], 'Before branch creation');
        } else {
            return this.createBranchGraph([
                { branch: 'main', commits: [
                    { hash: 'a1b2c3', message: 'Current commit', labels: ['HEAD', 'main', 'new-branch'] }
                ]}
            ], 'After branch creation', 'New branch points to same commit');
        }
    },

    visualizeCherryPick(parsed, state) {
        if (state === 'before') {
            return this.createBranchGraph([
                { branch: 'main', commits: [
                    { hash: 'a1b2c3', message: 'Main commit', labels: ['HEAD', 'main'] }
                ]},
                { branch: 'feature', commits: [
                    { hash: 'f1e2d3', message: 'Feature commit (cherry-pick this)', labels: ['feature'], highlight: true }
                ]}
            ], 'Before cherry-pick');
        } else {
            return this.createGraph([
                { hash: 'f1e2d3\'', message: 'Feature commit (copied)', labels: ['HEAD', 'main'], isNew: true },
                { hash: 'a1b2c3', message: 'Main commit', labels: [] }
            ], 'After cherry-pick', 'Commit copied to current branch');
        }
    },

    visualizeRevert(parsed, state) {
        if (state === 'before') {
            return this.createGraph([
                { hash: 'a1b2c3', message: 'Latest commit', labels: ['HEAD', 'main'] },
                { hash: 'd4e5f6', message: 'Bad commit (revert this)', labels: [], highlight: true },
                { hash: 'g7h8i9', message: 'Good commit', labels: [] }
            ], 'Before revert');
        } else {
            return this.createGraph([
                { hash: 'r1e2v3', message: 'Revert "Bad commit"', labels: ['HEAD', 'main'], isNew: true },
                { hash: 'a1b2c3', message: 'Latest commit', labels: [] },
                { hash: 'd4e5f6', message: 'Bad commit', labels: [] }
            ], 'After revert', 'New commit undoes the bad commit');
        }
    },

    visualizeDefault(parsed, state) {
        return this.createGraph([
            { hash: 'a1b2c3', message: 'Current commit', labels: ['HEAD', 'main'] },
            { hash: 'd4e5f6', message: 'Previous commit', labels: [] },
            { hash: 'g7h8i9', message: 'Earlier commit', labels: [] }
        ], state === 'before' ? 'Current state' : 'After command');
    },

    createGraph(commits, title, note = '') {
        let html = `<div class="graph-title">${title}</div>`;
        html += '<div class="commit-graph">';

        commits.forEach((commit, index) => {
            const isLast = index === commits.length - 1;
            
            html += '<div class="commit-node">';
            html += '<div style="position: relative;">';
            html += `<div class="commit-dot ${commit.isNew ? 'head' : ''} ${commit.highlight ? 'branch' : ''}"></div>`;
            if (!isLast) {
                html += '<div class="commit-line"></div>';
            }
            html += '</div>';
            
            html += '<div class="commit-info">';
            html += `<div class="commit-hash">${commit.hash}</div>`;
            html += `<div class="commit-message">${commit.message}</div>`;
            
            if (commit.labels && commit.labels.length > 0) {
                html += '<div class="commit-labels">';
                commit.labels.forEach(label => {
                    const labelClass = label === 'HEAD' ? 'head' : 
                                      label.includes('origin/') ? 'remote' : 'branch';
                    html += `<span class="label ${labelClass}">${label}</span>`;
                });
                html += '</div>';
            }
            
            html += '</div>';
            html += '</div>';
        });

        html += '</div>';
        
        if (note) {
            html += `<div style="margin-top: 15px; padding: 10px; background: rgba(59, 130, 246, 0.1); border-radius: 6px; color: var(--info-color); font-size: 0.9rem;">${note}</div>`;
        }

        return html;
    },

    createBranchGraph(branches, title, note = '') {
        let html = `<div class="graph-title">${title}</div>`;
        html += '<div style="display: grid; gap: 20px;">';

        branches.forEach(branch => {
            html += `<div>`;
            html += `<div style="font-weight: 600; color: var(--branch-color); margin-bottom: 10px;">Branch: ${branch.branch}</div>`;
            html += '<div class="commit-graph">';
            
            branch.commits.forEach((commit, index) => {
                const isLast = index === branch.commits.length - 1;
                
                html += '<div class="commit-node">';
                html += '<div style="position: relative;">';
                html += `<div class="commit-dot ${commit.highlight ? 'head' : ''} ${commit.shared ? 'branch' : ''}"></div>`;
                if (!isLast) {
                    html += '<div class="commit-line"></div>';
                }
                html += '</div>';
                
                html += '<div class="commit-info">';
                html += `<div class="commit-hash">${commit.hash}</div>`;
                html += `<div class="commit-message">${commit.message}</div>`;
                
                if (commit.labels && commit.labels.length > 0) {
                    html += '<div class="commit-labels">';
                    commit.labels.forEach(label => {
                        const labelClass = label === 'HEAD' ? 'head' : 'branch';
                        html += `<span class="label ${labelClass}">${label}</span>`;
                    });
                    html += '</div>';
                }
                
                html += '</div>';
                html += '</div>';
            });
            
            html += '</div>';
            html += '</div>';
        });

        html += '</div>';
        
        if (note) {
            html += `<div style="margin-top: 15px; padding: 10px; background: rgba(59, 130, 246, 0.1); border-radius: 6px; color: var(--info-color); font-size: 0.9rem;">${note}</div>`;
        }

        return html;
    }
};