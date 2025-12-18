document.addEventListener('DOMContentLoaded', function() {
    // グローバル変数
    let students = [...sampleStudents];
    let currentStudent = null;

    // DOM要素
    const studentTableBody = document.getElementById('studentTableBody');
    const studentModal = document.getElementById('studentModal');
    const modalContent = document.querySelector('.modal-content');
    const closeModal = document.querySelector('.close');
    const courseFilter = document.getElementById('courseFilter');
    const monthFilter = document.getElementById('monthFilter');
    const searchBtn = document.getElementById('searchBtn');
    const addStudentBtn = document.getElementById('addStudentBtn');
    const applicationCountEl = document.getElementById('applicationCount');
    const documentPassRateEl = document.getElementById('documentPassRate');
    const jobOfferRateEl = document.getElementById('jobOfferRate');
    const avgApplicationEl = document.getElementById('avgApplication');
    const documentTrendEl = document.getElementById('documentTrend');

    // 初期化
    function init() {
        populateCourseFilter();
        renderStudentTable(students);
        updateKPIs(students);
        setCurrentMonthFilter();
        setupEventListeners();
    }

    // コースフィルターを設定
    function populateCourseFilter() {
        courses.forEach(course => {
            const option = document.createElement('option');
            option.value = course;
            option.textContent = course;
            courseFilter.appendChild(option);
        });
    }

    // 現在の年月をフィルターに設定
    function setCurrentMonthFilter() {
        const now = new Date();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        monthFilter.value = `${now.getFullYear()}-${month}`;
    }

    // イベントリスナーを設定
    function setupEventListeners() {
        closeModal.addEventListener('click', () => {
            studentModal.style.display = 'none';
        });

        searchBtn.addEventListener('click', filterStudents);
        addStudentBtn.addEventListener('click', showAddStudentForm);

        // モーダル外をクリックで閉じる
        window.addEventListener('click', (e) => {
            if (e.target === studentModal) {
                studentModal.style.display = 'none';
            }
        });
    }

    // 学生をフィルタリング
    function filterStudents() {
        const selectedCourse = courseFilter.value;
        const selectedMonth = monthFilter.value;
        
        let filtered = [...sampleStudents];
        
        if (selectedCourse) {
            filtered = filtered.filter(student => student.course === selectedCourse);
        }
        
        if (selectedMonth) {
            const [year, month] = selectedMonth.split('-').map(Number);
            filtered = filtered.filter(student => {
                const gradDate = new Date(student.graduationDate);
                return gradDate.getFullYear() === year && (gradDate.getMonth() + 1) === month;
            });
        }
        
        students = filtered;
        renderStudentTable(students);
        updateKPIs(students);
    }

    // 学生テーブルをレンダリング
    function renderStudentTable(students) {
        studentTableBody.innerHTML = '';
        
        if (students.length === 0) {
            const row = document.createElement('tr');
            row.innerHTML = `<td colspan="7" class="text-center">該当する受講生が見つかりませんでした</td>`;
            studentTableBody.appendChild(row);
            return;
        }
        
        students.forEach(student => {
            const applications = student.applications || [];
            const documentPassed = applications.filter(app => app.documentResult === '通過').length;
            const interviews = applications.filter(app => app.hasInterview).length;
            const jobOffers = applications.filter(app => app.hasJobOffer).length;
            
            const documentPassRate = applications.length > 0 
                ? Math.round((documentPassed / applications.length) * 100) 
                : 0;
                
            const jobOfferRate = interviews > 0 
                ? Math.round((jobOffers / interviews) * 100) 
                : 0;
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td>${student.course}</td>
                <td>${applications.length}社</td>
                <td>${documentPassRate}%</td>
                <td>${jobOfferRate}%</td>
                <td>
                    <button class="btn-detail" data-id="${student.id}">詳細</button>
                </td>
            `;
            
            row.querySelector('.btn-detail').addEventListener('click', () => showStudentDetail(student.id));
            studentTableBody.appendChild(row);
        });
    }

    // KPIを更新
    function updateKPIs(students) {
        if (students.length === 0) {
            applicationCountEl.textContent = '0';
            documentPassRateEl.textContent = '0%';
            jobOfferRateEl.textContent = '0%';
            avgApplicationEl.textContent = '0';
            documentTrendEl.textContent = '0%';
            return;
        }
        
        // 応募企業数の合計
        const totalApplications = students.reduce((sum, student) => {
            return sum + (student.applications ? student.applications.length : 0);
        }, 0);
        
        // 書類通過数
        const documentPassed = students.reduce((sum, student) => {
            return sum + (student.applications ? 
                student.applications.filter(app => app.documentResult === '通過').length : 0);
        }, 0);
        
        // 面接数
        const interviews = students.reduce((sum, student) => {
            return sum + (student.applications ? 
                student.applications.filter(app => app.hasInterview).length : 0);
        }, 0);
        
        // 内定数
        const jobOffers = students.reduce((sum, student) => {
            return sum + (student.applications ? 
                student.applications.filter(app => app.hasJobOffer).length : 0);
        }, 0);
        
        // 計算
        const avgApplications = Math.round(totalApplications / students.length * 10) / 10;
        const passRate = totalApplications > 0 
            ? Math.round((documentPassed / totalApplications) * 100) 
            : 0;
        const offerRate = interviews > 0 
            ? Math.round((jobOffers / interviews) * 100) 
            : 0;
        
        // 表示を更新
        applicationCountEl.textContent = totalApplications;
        documentPassRateEl.textContent = `${passRate}%`;
        jobOfferRateEl.textContent = `${offerRate}%`;
        avgApplicationEl.textContent = avgApplications;
        
        // トレンド（簡易的に前月比を表示）
        const trend = Math.floor(Math.random() * 10) - 2; // ランダムな値（デモ用）
        documentTrendEl.textContent = `${trend >= 0 ? '+' : ''}${trend}%`;
        documentTrendEl.className = trend >= 0 ? 'trend-up' : 'trend-down';
    }

    // 学生詳細を表示
    function showStudentDetail(studentId) {
        const student = sampleStudents.find(s => s.id === studentId);
        if (!student) return;
        
        currentStudent = student;
        
        // モーダルにデータを表示
        const detailEl = document.getElementById('studentDetail');
        detailEl.innerHTML = `
            <div class="student-info">
                <h3>${student.name} (${student.id})</h3>
                <p>コース: ${student.course}</p>
                <p>修了日: ${formatDate(student.graduationDate)}</p>
            </div>
            <div class="tabs">
                <div class="tab active" data-tab="applications">応募企業一覧</div>
                <div class="tab" data-tab="stats">統計</div>
            </div>
            <div class="tab-content active" id="applications-tab">
                ${renderApplicationsTable(student.applications || [])}
                <button class="btn-primary" id="addApplicationBtn">
                    <span class="material-icons">add</span> 応募を追加
                </button>
            </div>
            <div class="tab-content" id="stats-tab">
                ${renderStatsTab(student)}
            </div>
        `;
        
        // タブ切り替えのイベントを設定
        setupTabs();
        
        // 応募追加ボタンのイベントを設定
        const addBtn = document.getElementById('addApplicationBtn');
        if (addBtn) {
            addBtn.addEventListener('click', showAddApplicationForm);
        }
        
        // モーダルを表示
        studentModal.style.display = 'flex';
    }
    
    // 応募一覧テーブルをレンダリング
    function renderApplicationsTable(applications) {
        if (applications.length === 0) {
            return `
                <p>応募情報がありません。</p>
                <button class="btn-primary" id="addApplicationBtn">
                    <span class="material-icons">add</span> 応募を追加
                </button>
            `;
        }
        
        return `
            <div class="table-responsive">
                <table class="applications-table">
                    <thead>
                        <tr>
                            <th>応募日</th>
                            <th>企業名</th>
                            <th>職種</th>
                            <th>応募経路</th>
                            <th>ステータス</th>
                            <th>書類結果</th>
                            <th>アクション</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${applications.map((app, index) => `
                            <tr>
                                <td>${formatDate(app.date)}</td>
                                <td>${app.company}</td>
                                <td>${app.position}</td>
                                <td>${app.source}</td>
                                <td>${getStatusBadge(app.status)}</td>
                                <td>${app.documentResult || '-'}</td>
                                <td>
                                    <button class="btn-edit" data-index="${index}">編集</button>
                                    <button class="btn-delete" data-index="${index}">削除</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            <button class="btn-primary" id="addApplicationBtn">
                <span class="material-icons">add</span> 応募を追加
            </button>
        `;
    }
    
    // 統計タブをレンダリング
    function renderStatsTab(student) {
        const applications = student.applications || [];
        const documentPassed = applications.filter(app => app.documentResult === '通過').length;
        const interviews = applications.filter(app => app.hasInterview).length;
        const jobOffers = applications.filter(app => app.hasJobOffer).length;
        
        const documentPassRate = applications.length > 0 
            ? Math.round((documentPassed / applications.length) * 100) 
            : 0;
            
        const jobOfferRate = interviews > 0 
            ? Math.round((jobOffers / interviews) * 100) 
            : 0;
        
        // 応募ソースの集計
        const sources = {};
        applications.forEach(app => {
            sources[app.source] = (sources[app.source] || 0) + 1;
        });
        
        const sourceItems = Object.entries(sources).map(([source, count]) => {
            const percentage = Math.round((count / applications.length) * 100);
            return `
                <div class="stat-item">
                    <div class="stat-label">${source}:</div>
                    <div class="stat-bar-container">
                        <div class="stat-bar" style="width: ${percentage}%;"></div>
                    </div>
                    <div class="stat-value">${count}件 (${percentage}%)</div>
                </div>
            `;
        }).join('');
        
        return `
            <div class="stats-container">
                <div class="stat-card">
                    <h4>応募状況</h4>
                    <div class="stat-number">${applications.length} 社</div>
                    <div class="stat-desc">総応募企業数</div>
                </div>
                
                <div class="stat-card">
                    <h4>書類通過率</h4>
                    <div class="stat-number">${documentPassRate}%</div>
                    <div class="stat-desc">${documentPassed}/${applications.length || '-'} 社</div>
                </div>
                
                <div class="stat-card">
                    <h4>内定率</h4>
                    <div class="stat-number">${jobOfferRate}%</div>
                    <div class="stat-desc">${jobOffers}/${interviews || '-'} 社</div>
                </div>
                
                <div class="stat-section">
                    <h4>応募経路</h4>
                    <div class="stat-bars">
                        ${sourceItems || '<p>データがありません</p>'}
                    </div>
                </div>
            </div>
        `;
    }
    
    // タブ切り替えを設定
    function setupTabs() {
        const tabs = document.querySelectorAll('.tab');
        const tabContents = document.querySelectorAll('.tab-content');
        
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                // アクティブなタブを削除
                tabs.forEach(t => t.classList.remove('active'));
                tabContents.forEach(c => c.classList.remove('active'));
                
                // クリックしたタブをアクティブに
                tab.classList.add('active');
                const tabId = tab.getAttribute('data-tab');
                document.getElementById(`${tabId}-tab`).classList.add('active');
            });
        });
    }
    
    // ステータスバッジを取得
    function getStatusBadge(status) {
        const statusMap = {
            '応募中': 'status-pending',
            '書類通過': 'status-success',
            '書類不通過': 'status-error',
            '内定': 'status-success',
            '不採用': 'status-error'
        };
        
        const className = statusMap[status] || 'status-default';
        return `<span class="status-badge ${className}">${status}</span>`;
    }
    
    // 日付をフォーマット
    function formatDate(dateString) {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('ja-JP', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).replace(/\//g, '/');
    }
    
    // 新規学生追加フォームを表示
    function showAddStudentForm() {
        const detailEl = document.getElementById('studentDetail');
        detailEl.innerHTML = `
            <h3>新規受講生を追加</h3>
            <form id="studentForm">
                <div class="form-group">
                    <label for="studentName">氏名</label>
                    <input type="text" id="studentName" class="form-control" required>
                </div>
                <div class="form-group">
                    <label for="studentCourse">コース</label>
                    <select id="studentCourse" class="form-control" required>
                        <option value="">選択してください</option>
                        ${courses.map(course => 
                            `<option value="${course}">${course}</option>`
                        ).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label for="graduationDate">修了日</label>
                    <input type="date" id="graduationDate" class="form-control" required>
                </div>
                <div class="form-actions">
                    <button type="button" class="btn-secondary" id="cancelAddStudent">キャンセル</button>
                    <button type="submit" class="btn-primary">保存</button>
                </div>
            </form>
        `;
        
        // 今日の日付をデフォルトに設定
        document.getElementById('graduationDate').valueAsDate = new Date();
        
        // フォームのイベントを設定
        const form = document.getElementById('studentForm');
        form.addEventListener('submit', handleAddStudentSubmit);
        
        const cancelBtn = document.getElementById('cancelAddStudent');
        cancelBtn.addEventListener('click', () => {
            studentModal.style.display = 'none';
        });
        
        studentModal.style.display = 'flex';
    }
    
    // 新規応募追加フォームを表示
    function showAddApplicationForm() {
        const detailEl = document.getElementById('studentDetail');
        detailEl.innerHTML = `
            <h3>応募情報を追加</h3>
            <form id="applicationForm">
                <div class="form-group">
                    <label for="companyName">企業名</label>
                    <input type="text" id="companyName" class="form-control" required>
                </div>
                <div class="form-group">
                    <label for="applicationDate">応募日</label>
                    <input type="date" id="applicationDate" class="form-control" required>
                </div>
                <div class="form-group">
                    <label for="position">職種</label>
                    <input type="text" id="position" class="form-control" required>
                </div>
                <div class="form-group">
                    <label for="source">応募経路</label>
                    <select id="source" class="form-control" required>
                        <option value="">選択してください</option>
                        <option value="ハローワーク">ハローワーク</option>
                        <option value="学校紹介">学校紹介</option>
                        <option value="求人サイト">求人サイト</option>
                        <option value="企業直接">企業直接</option>
                    </select>
                </div>
                <div class="form-actions">
                    <button type="button" class="btn-secondary" id="cancelAddApplication">キャンセル</button>
                    <button type="submit" class="btn-primary">保存</button>
                </div>
            </form>
        `;
        
        // 今日の日付をデフォルトに設定
        document.getElementById('applicationDate').valueAsDate = new Date();
        
        // フォームのイベントを設定
        const form = document.getElementById('applicationForm');
        form.addEventListener('submit', handleAddApplicationSubmit);
        
        const cancelBtn = document.getElementById('cancelAddApplication');
        cancelBtn.addEventListener('click', () => {
            showStudentDetail(currentStudent.id);
        });
    }
    
    // 新規学生を追加
    function handleAddStudentSubmit(e) {
        e.preventDefault();
        
        const newStudent = {
            id: `STD${String(sampleStudents.length + 1).padStart(3, '0')}`,
            name: document.getElementById('studentName').value,
            course: document.getElementById('studentCourse').value,
            graduationDate: document.getElementById('graduationDate').value,
            applications: []
        };
        
        sampleStudents.push(newStudent);
        renderStudentTable(students);
        updateKPIs(students);
        studentModal.style.display = 'none';
        
        // 追加した学生を表示
        showStudentDetail(newStudent.id);
    }
    
    // 新規応募を追加
    function handleAddApplicationSubmit(e) {
        e.preventDefault();
        
        const newApplication = {
            company: document.getElementById('companyName').value,
            date: document.getElementById('applicationDate').value,
            position: document.getElementById('position').value,
            source: document.getElementById('source').value,
            status: '応募中',
            documentResult: '審査中',
            resumeCreated: false,
            workHistoryCreated: false,
            portfolioSubmitted: false
        };
        
        if (!currentStudent.applications) {
            currentStudent.applications = [];
        }
        
        currentStudent.applications.push(newApplication);
        
        // 学生の詳細を再表示
        showStudentDetail(currentStudent.id);
        
        // テーブルとKPIを更新
        renderStudentTable(students);
        updateKPIs(students);
        
        // ローカルストレージを更新
        localStorage.setItem('students', JSON.stringify(students));
    }
    
    // 応募情報編集フォームを表示
    function showEditApplicationForm(applicationIndex) {
        const application = currentStudent.applications[applicationIndex];
        const detailEl = document.getElementById('studentDetail');
        
        detailEl.innerHTML = `
            <h3>応募情報を編集</h3>
            <form id="editApplicationForm" data-index="${applicationIndex}">
                <div class="form-group">
                    <label for="editCompanyName">企業名</label>
                    <input type="text" id="editCompanyName" class="form-control" value="${application.company || ''}" required>
                </div>
                <div class="form-group">
                    <label for="editApplicationDate">応募日</label>
                    <input type="date" id="editApplicationDate" class="form-control" 
                           value="${application.date || ''}" required>
                </div>
                <div class="form-group">
                    <label for="editPosition">職種</label>
                    <input type="text" id="editPosition" class="form-control" 
                           value="${application.position || ''}" required>
                </div>
                <div class="form-group">
                    <label for="editSource">応募経路</label>
                    <select id="editSource" class="form-control" required>
                        <option value="ハローワーク" ${application.source === 'ハローワーク' ? 'selected' : ''}>ハローワーク</option>
                        <option value="学校紹介" ${application.source === '学校紹介' ? 'selected' : ''}>学校紹介</option>
                        <option value="求人サイト" ${application.source === '求人サイト' ? 'selected' : ''}>求人サイト</option>
                        <option value="企業直接" ${application.source === '企業直接' ? 'selected' : ''}>企業直接</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="editStatus">ステータス</label>
                    <select id="editStatus" class="form-control" required>
                        <option value="応募中" ${application.status === '応募中' ? 'selected' : ''}>応募中</option>
                        <option value="書類通過" ${application.status === '書類通過' ? 'selected' : ''}>書類通過</option>
                        <option value="書類不通過" ${application.status === '書類不通過' ? 'selected' : ''}>書類不通過</option>
                        <option value="内定" ${application.status === '内定' ? 'selected' : ''}>内定</option>
                        <option value="不採用" ${application.status === '不採用' ? 'selected' : ''}>不採用</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="editDocumentResult">書類結果</label>
                    <select id="editDocumentResult" class="form-control">
                        <option value="">選択してください</option>
                        <option value="通過" ${application.documentResult === '通過' ? 'selected' : ''}>通過</option>
                        <option value="不通過" ${application.documentResult === '不通過' ? 'selected' : ''}>不通過</option>
                        <option value="審査中" ${!application.documentResult || application.documentResult === '審査中' ? 'selected' : ''}>審査中</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>書類作成状況</label>
                    <div>
                        <label style="display: block;">
                            <input type="checkbox" name="resumeCreated" ${application.resumeCreated ? 'checked' : ''}>
                            履歴書作成済み
                        </label>
                        <label style="display: block;">
                            <input type="checkbox" name="workHistoryCreated" ${application.workHistoryCreated ? 'checked' : ''}>
                            職務経歴書作成済み
                        </label>
                        <label style="display: block;">
                            <input type="checkbox" name="portfolioSubmitted" ${application.portfolioSubmitted ? 'checked' : ''}>
                            ポートフォリオ提出済み
                        </label>
                    </div>
                </div>
                <div class="form-actions">
                    <button type="button" class="btn-secondary" id="cancelEditApplication">キャンセル</button>
                    <button type="submit" class="btn-primary">保存</button>
                </div>
            </form>
        `;

        // フォームのイベントリスナーを設定
        const form = document.getElementById('editApplicationForm');
        form.addEventListener('submit', handleEditApplicationSubmit);
        
        const cancelBtn = document.getElementById('cancelEditApplication');
        cancelBtn.addEventListener('click', () => {
            showStudentDetail(currentStudent.id);
        });
    }

    // 編集フォームの送信を処理
    function handleEditApplicationSubmit(e) {
        e.preventDefault();
        
        const form = e.target;
        const applicationIndex = parseInt(form.dataset.index, 10);
        const application = currentStudent.applications[applicationIndex];
        
        // フォームの値を取得して更新
        application.company = document.getElementById('editCompanyName').value;
        application.date = document.getElementById('editApplicationDate').value;
        application.position = document.getElementById('editPosition').value;
        application.source = document.getElementById('editSource').value;
        application.status = document.getElementById('editStatus').value;
        application.documentResult = document.getElementById('editDocumentResult').value;
        
        // チェックボックスの値を取得
        application.resumeCreated = document.querySelector('input[name="resumeCreated"]').checked;
        application.workHistoryCreated = document.querySelector('input[name="workHistoryCreated"]').checked;
        application.portfolioSubmitted = document.querySelector('input[name="portfolioSubmitted"]').checked;
        
        // 学生詳細を再表示
        showStudentDetail(currentStudent.id);
        
        // テーブルとKPIを更新
        renderStudentTable(students);
        updateKPIs(students);
        
        // ローカルストレージを更新
        localStorage.setItem('students', JSON.stringify(students));
    }

    // 学生詳細表示時に編集ボタンのイベントを設定
    function setupEditButtons() {
        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.target.dataset.index, 10);
                showEditApplicationForm(index);
            });
        });
    }

    // 初期化時にローカルストレージからデータを読み込む
    function loadFromLocalStorage() {
        const savedStudents = localStorage.getItem('students');
        if (savedStudents) {
            students = JSON.parse(savedStudents);
        } else {
            // 初回起動時はサンプルデータを使用
            students = [...sampleStudents];
            localStorage.setItem('students', JSON.stringify(students));
        }
    }

    // 初期化を実行
    loadFromLocalStorage();
    init();
    
    // 学生詳細を表示する関数をオーバーライドして編集ボタンの設定を追加
    const originalShowStudentDetail = showStudentDetail;
    showStudentDetail = function(studentId) {
        originalShowStudentDetail(studentId);
        // 非同期でDOMが更新されるのを待ってから実行
        setTimeout(setupEditButtons, 0);
    };
});
