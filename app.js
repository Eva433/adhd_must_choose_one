// ===== State Management =====
const state = {
    tasks: [],
    analysisResult: null,
    currentStep: 1
};

// ===== DOM Elements =====
const elements = {
    taskInputs: document.getElementById('task-inputs'),
    addTaskBtn: document.getElementById('add-task-btn'),
    analyzeBtn: document.getElementById('analyze-btn'),
    inputSection: document.getElementById('input-section'),
    analysisSection: document.getElementById('analysis-section'),
    checklistSection: document.getElementById('checklist-section'),
    loadingState: document.getElementById('loading-state'),
    analysisResult: document.getElementById('analysis-result'),
    priorityList: document.getElementById('priority-list'),
    executionOrder: document.getElementById('execution-order'),
    recommendations: document.getElementById('recommendations'),
    acceptBtn: document.getElementById('accept-btn'),
    rejectBtn: document.getElementById('reject-btn'),
    feedbackInput: document.getElementById('feedback-input'),
    feedbackText: document.getElementById('feedback-text'),
    reanalyzeBtn: document.getElementById('reanalyze-btn'),
    checklistContainer: document.getElementById('checklist-container'),
    restartBtn: document.getElementById('restart-btn'),
    exportBtn: document.getElementById('export-btn')
};

// ===== Initialize =====
function init() {
    // Add initial task inputs
    for (let i = 0; i < 3; i++) {
        addTaskInput();
    }

    // Event listeners
    elements.addTaskBtn.addEventListener('click', addTaskInput);
    elements.analyzeBtn.addEventListener('click', analyzeTasks);
    elements.acceptBtn.addEventListener('click', acceptPlan);
    elements.rejectBtn.addEventListener('click', showFeedbackInput);
    elements.reanalyzeBtn.addEventListener('click', reanalyzeTasks);
    elements.restartBtn.addEventListener('click', restart);
    elements.exportBtn.addEventListener('click', exportChecklist);

    // Input validation
    elements.taskInputs.addEventListener('input', validateInputs);
}

// ===== Task Input Management =====
function addTaskInput() {
    const taskCount = elements.taskInputs.children.length;
    if (taskCount >= 5) {
        elements.addTaskBtn.disabled = true;
        return;
    }

    const wrapper = document.createElement('div');
    wrapper.className = 'task-input-wrapper';
    wrapper.innerHTML = `
        <span class="task-number">${taskCount + 1}</span>
        <input type="text" placeholder="输入一个任务或想法..." maxlength="200">
        ${taskCount >= 1 ? '<button class="remove-task-btn" onclick="removeTaskInput(this)">×</button>' : ''}
    `;

    elements.taskInputs.appendChild(wrapper);

    if (taskCount + 1 >= 5) {
        elements.addTaskBtn.disabled = true;
    }
}

function removeTaskInput(btn) {
    const wrapper = btn.parentElement;
    wrapper.remove();

    // Update task numbers
    const inputs = elements.taskInputs.querySelectorAll('.task-input-wrapper');
    inputs.forEach((input, index) => {
        input.querySelector('.task-number').textContent = index + 1;
    });

    elements.addTaskBtn.disabled = false;
    validateInputs();
}

function validateInputs() {
    const inputs = elements.taskInputs.querySelectorAll('input');
    const filledInputs = Array.from(inputs).filter(input => input.value.trim() !== '');

    elements.analyzeBtn.disabled = filledInputs.length === 0;
}

// ===== Task Analysis =====
async function analyzeTasks() {
    // Collect tasks
    const inputs = elements.taskInputs.querySelectorAll('input');
    state.tasks = Array.from(inputs)
        .map(input => input.value.trim())
        .filter(task => task !== '');

    if (state.tasks.length === 0) return;

    // Show analysis section
    showSection('analysis');
    elements.loadingState.style.display = 'block';
    elements.analysisResult.classList.add('hidden');

    try {
        // 使用AI服务分析任务
        state.analysisResult = await aiService.analyzeTasks(state.tasks);

        // Show results
        elements.loadingState.style.display = 'none';
        elements.analysisResult.classList.remove('hidden');
        displayAnalysisResults();
    } catch (error) {
        // 错误处理
        elements.loadingState.style.display = 'none';
        alert(`分析失败: ${error.message}\n\n请检查AI配置或网络连接。`);
        showSection('input');
    }
}




function displayAnalysisResults() {
    // Display priority list
    elements.priorityList.innerHTML = state.analysisResult.priority
        .map((item, index) => `
            <div class="priority-item">
                <strong>P${index + 1}</strong> - ${item.task}
                <br>
                <small style="color: var(--text-muted);">
                    重要性: ${item.importance}/10 | 紧急性: ${item.urgency}/10 | ${item.reason}
                </small>
            </div>
        `).join('');

    // Display execution order
    elements.executionOrder.innerHTML = state.analysisResult.executionOrder
        .map((item, index) => `
            <div class="execution-item">
                <strong>${index + 1}.</strong> ${item.task}
            </div>
        `).join('');

    // Display recommendations
    let recommendationsHTML = '';

    if (state.analysisResult.recommendations.postpone.length > 0) {
        recommendationsHTML += `
            <p><strong>📌 建议延后：</strong>${state.analysisResult.recommendations.postpone.join('、')}</p>
        `;
    }

    state.analysisResult.recommendations.tips.forEach(tip => {
        recommendationsHTML += `<p>💡 ${tip}</p>`;
    });

    elements.recommendations.innerHTML = recommendationsHTML;
}

// ===== Feedback Handling =====
function showFeedbackInput() {
    elements.feedbackInput.classList.remove('hidden');
    elements.feedbackText.focus();
}

async function reanalyzeTasks() {
    const feedback = elements.feedbackText.value.trim();
    if (!feedback) return;

    // Show loading
    elements.loadingState.style.display = 'block';
    elements.analysisResult.classList.add('hidden');
    elements.feedbackInput.classList.add('hidden');
    elements.feedbackText.value = '';

    try {
        // 使用AI服务重新分析，带上用户反馈
        state.analysisResult = await aiService.analyzeTasks(state.tasks, feedback);

        // Show results
        elements.loadingState.style.display = 'none';
        elements.analysisResult.classList.remove('hidden');
        displayAnalysisResults();
    } catch (error) {
        // 错误处理
        elements.loadingState.style.display = 'none';
        elements.feedbackInput.classList.remove('hidden');
        elements.feedbackText.value = feedback; // 恢复用户输入
        alert(`重新分析失败: ${error.message}\n\n请检查AI配置或网络连接。`);
    }
}

function acceptPlan() {
    showSection('checklist');
    generateChecklist();
}

// ===== Checklist Generation =====
function generateChecklist() {
    elements.checklistContainer.innerHTML = state.analysisResult.executionOrder
        .map((item, index) => `
            <div class="checklist-item" data-index="${index}">
                <div class="checklist-checkbox" onclick="toggleChecklistItem(${index})"></div>
                <span class="checklist-number">${index + 1}</span>
                <span class="checklist-text">${item.task}</span>
            </div>
        `).join('');
}

function toggleChecklistItem(index) {
    const item = elements.checklistContainer.querySelector(`[data-index="${index}"]`);
    item.classList.toggle('completed');
}

// ===== Export Functionality =====
function exportChecklist() {
    const tasks = state.analysisResult.executionOrder.map((item, index) =>
        `${index + 1}. ${item.task}`
    ).join('\n');

    const content = `ADHD拯救计划 - 行动清单
生成时间: ${new Date().toLocaleString('zh-CN')}

=== 执行顺序 ===
${tasks}

=== 建议 ===
${state.analysisResult.recommendations.tips.join('\n')}
`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ADHD拯救计划_${new Date().getTime()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
}

// ===== Navigation =====
function showSection(section) {
    elements.inputSection.classList.remove('active');
    elements.analysisSection.classList.remove('active');
    elements.checklistSection.classList.remove('active');

    switch (section) {
        case 'input':
            elements.inputSection.classList.add('active');
            state.currentStep = 1;
            break;
        case 'analysis':
            elements.analysisSection.classList.add('active');
            state.currentStep = 2;
            break;
        case 'checklist':
            elements.checklistSection.classList.add('active');
            state.currentStep = 3;
            break;
    }

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function restart() {
    // Reset state
    state.tasks = [];
    state.analysisResult = null;
    state.currentStep = 1;

    // Clear inputs
    elements.taskInputs.innerHTML = '';
    for (let i = 0; i < 3; i++) {
        addTaskInput();
    }

    // Reset UI
    elements.feedbackInput.classList.add('hidden');
    elements.feedbackText.value = '';
    elements.analyzeBtn.disabled = true;

    // Show input section
    showSection('input');
}

// ===== Initialize App =====
document.addEventListener('DOMContentLoaded', init);
