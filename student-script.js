document.addEventListener('DOMContentLoaded', function () {
    let currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser || currentUser.role !== 'student') {
        window.location.href = 'login.html';
        return;
    }

    let students = JSON.parse(localStorage.getItem('students')) || [...sampleStudents];
    let currentStudent = students.find(s => s.id === currentUser.id);

    const userNameEl = document.getElementById('userName');
    const userCourseEl = document.getElementById('userCourse');
    const userAvatarEl = document.getElementById('userAvatar');
    const myAppCountEl = document.getElementById('myAppCount');
    const myPassRateEl = document.getElementById('myPassRate');
    const myPendingCountEl = document.getElementById('myPendingCount');
    const myOffersEl = document.getElementById('myOffers');
    const applicationListEl = document.getElementById('applicationList');
    const addAppBtn = document.getElementById('addAppBtn');
    const appModal = document.getElementById('appModal');
    const closeModal = document.querySelector('.close');

    function init() {
        if (!currentStudent) return;
        userNameEl.textContent = currentStudent.name;
        userCourseEl.textContent = currentStudent.course;
        userAvatarEl.textContent = currentStudent.name.charAt(0);

        renderStats();
        renderApplications();
        setupCheckboxes();
    }

    function renderStats() {
        const apps = currentStudent.applications || [];
        const passed = apps.filter(a => a.documentResult === '通過').length;
        const pending = apps.filter(a => a.documentResult === '審査中' || !a.documentResult).length;
        const offers = apps.filter(a => a.hasJobOffer).length;

        myAppCountEl.textContent = `${apps.length}社`;
        myPassRateEl.textContent = apps.length > 0 ? `${Math.round((passed / apps.length) * 100)}%` : '0%';
        myPendingCountEl.textContent = pending;
        myOffersEl.textContent = `${offers}件`;
    }

    function renderApplications() {
        const apps = currentStudent.applications || [];
        if (apps.length === 0) {
            applicationListEl.innerHTML = '<div style="padding: 40px; text-align: center; color: var(--text-muted);">応募履歴がありません</div>';
            return;
        }

        let html = `
            <table>
                <thead>
                    <tr>
                        <th>応募日</th>
                        <th>企業名</th>
                        <th>ステータス</th>
                        <th>書類準備</th>
                        <th>アクション</th>
                    </tr>
                </thead>
                <tbody>
        `;

        apps.forEach((app, index) => {
            const resumeStatus = app.resumeCreated ? '<span style="color:#10b981; font-weight:bold;" title="履歴書OK">✓履歴</span>' : '<span style="color:#cbd5e1">履歴</span>';
            const workStatus = app.workHistoryCreated ? '<span style="color:#10b981; font-weight:bold;" title="職務経歴書OK">✓職歴</span>' : '<span style="color:#cbd5e1">職歴</span>';
            const portStatus = app.portfolioSubmitted ? '<span style="color:#10b981; font-weight:bold;" title="ポートフォリオOK">✓PF</span>' : '<span style="color:#cbd5e1">PF</span>';

            html += `
                <tr>
                    <td>${app.date || '-'}</td>
                    <td style="font-weight: 600;">
                        ${app.company}
                        <div style="font-size:0.75rem; color:#64748b; font-weight:400;">${app.position}</div>
                    </td>
                    <td>${getStatusBadge(app.status)}<br><span style="font-size:0.7em; color:#64748b;">${app.documentResult || ''}</span></td>
                    <td>
                        <div style="display:flex; gap:8px; font-size:0.75rem;">
                            ${resumeStatus} ${workStatus} ${portStatus}
                        </div>
                    </td>
                    <td>
                        <button class="btn-edit" onclick="editApp(${index})">編集</button>
                    </td>
                </tr>
            `;
        });

        html += `</tbody></table>`;
        applicationListEl.innerHTML = html;
    }

    function getStatusBadge(status) {
        const statusMap = {
            '応募中': 'status-pending',
            '書類通過': 'status-success',
            '内定': 'status-success',
            '不採用': 'status-error'
        };
        const className = statusMap[status] || 'status-default';
        return `<span class="status-badge ${className}">${status}</span>`;
    }

    function setupCheckboxes() {
        const checkResume = document.getElementById('checkResume');
        const checkWorkHistory = document.getElementById('checkWorkHistory');
        const checkPortfolio = document.getElementById('checkPortfolio');

        // デモ用：最初の応募データがあればその値をセット
        if (currentStudent.applications && currentStudent.applications.length > 0) {
            const first = currentStudent.applications[0];
            checkResume.checked = first.resumeCreated;
            checkWorkHistory.checked = first.workHistoryCreated;
            checkPortfolio.checked = first.portfolioSubmitted;
        }
    }

    window.logout = function () {
        localStorage.removeItem('currentUser');
        window.location.href = 'login.html';
    };

    addAppBtn.addEventListener('click', () => {
        showAppForm();
    });

    closeModal.addEventListener('click', () => {
        appModal.style.display = 'none';
    });

    function showAppForm(index = null) {
        const isEdit = index !== null;
        const app = isEdit ? currentStudent.applications[index] : {
            company: '', date: '', position: '', source: '求人サイト', status: '応募中',
            resumeCreated: false, workHistoryCreated: false, portfolioSubmitted: false
        };

        const modalBody = document.getElementById('modalBody');
        modalBody.innerHTML = `
            <form id="appForm">
                <div class="form-group">
                    <label>企業名</label>
                    <input type="text" id="compName" class="form-control" value="${app.company}" required>
                </div>
                <div class="form-group">
                    <label>応募日</label>
                    <input type="date" id="appDate" class="form-control" value="${app.date}" required>
                </div>
                <div class="form-group">
                    <label>職種</label>
                    <input type="text" id="appPos" class="form-control" value="${app.position}" required>
                </div>
                <div class="form-group">
                    <label>ステータス</label>
                    <select id="appStatus" class="form-control">
                        <option value="応募中" ${app.status === '応募中' ? 'selected' : ''}>応募中</option>
                        <option value="書類通過" ${app.status === '書類通過' ? 'selected' : ''}>書類通過</option>
                        <option value="内定" ${app.status === '内定' ? 'selected' : ''}>内定</option>
                        <option value="不採用" ${app.status === '不採用' ? 'selected' : ''}>不採用</option>
                    </select>
                </div>
                
                <div class="form-group" style="background: #f8fafc; padding: 16px; border-radius: 8px;">
                    <label style="margin-bottom: 12px; display: block;">提出書類の準備状況</label>
                    <div style="display: flex; flex-direction: column; gap: 8px;">
                        <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                            <input type="checkbox" id="appResume" ${app.resumeCreated ? 'checked' : ''}>
                            履歴書の作成・更新
                        </label>
                        <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                            <input type="checkbox" id="appWorkHistory" ${app.workHistoryCreated ? 'checked' : ''}>
                            職務経歴書の作成・更新
                        </label>
                        <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                            <input type="checkbox" id="appPortfolio" ${app.portfolioSubmitted ? 'checked' : ''}>
                            ポートフォリオの準備
                        </label>
                    </div>
                </div>

                <div class="form-actions" style="justify-content: space-between;">
                    ${isEdit ? `<button type="button" class="btn-delete" onclick="deleteApp(${index})" style="background: #fee2e2; color: #991b1b; border: 1px solid #fecaca; margin-right: auto;">削除</button>` : '<div></div>'}
                    <div style="display: flex; gap: 12px;">
                        <button type="button" class="btn-secondary" onclick="document.getElementById('appModal').style.display='none'">キャンセル</button>
                        <button type="submit" class="btn-primary">保存</button>
                    </div>
                </div>
            </form>
        `;

        document.getElementById('appForm').onsubmit = (e) => {
            e.preventDefault();
            const newApp = {
                ...app,
                company: document.getElementById('compName').value,
                date: document.getElementById('appDate').value,
                position: document.getElementById('appPos').value,
                status: document.getElementById('appStatus').value,
                resumeCreated: document.getElementById('appResume').checked,
                workHistoryCreated: document.getElementById('appWorkHistory').checked,
                portfolioSubmitted: document.getElementById('appPortfolio').checked
            };

            if (isEdit) {
                currentStudent.applications[index] = newApp;
            } else {
                currentStudent.applications.push(newApp);
            }

            saveData();
            appModal.style.display = 'none';
            renderStats();
            renderApplications();
        };

        appModal.style.display = 'flex';
    }

    window.editApp = function (index) {
        showAppForm(index);
    };

    window.deleteApp = function (index) {
        if (confirm('この応募情報を削除してもよろしいですか？')) {
            currentStudent.applications.splice(index, 1);
            saveData();
            appModal.style.display = 'none';
            renderStats();
            renderApplications();
        }
    };

    function saveData() {
        localStorage.setItem('students', JSON.stringify(students));
    }

    init();
});
