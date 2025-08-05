// 数据存储
let teachers = []; // 教师列表
let teams = []; // 队伍列表
let matchHistory = []; // 比赛历史
let currentMatchTeams = null; // 当前比赛队伍

// DOM 元素
const sections = {
    addTeacher: document.getElementById('add-teacher-section'),
    teamMatch: document.getElementById('team-match-section'),
    viewRecords: document.getElementById('view-records-section'),
    viewRankings: document.getElementById('view-rankings-section')
};

const navButtons = {
    addTeacher: document.getElementById('btn-add-teacher'),
    teamMatch: document.getElementById('btn-team-match'),
    viewRecords: document.getElementById('btn-view-records'),
    viewRankings: document.getElementById('btn-view-rankings')
};

const addTeacherBtn = document.getElementById('confirm-add-teacher');
const teacherNameInput = document.getElementById('teacher-name');
const teachersList = document.getElementById('teachers-list');
const formTeamsBtn = document.getElementById('confirm-form-teams');
const teamsResult = document.getElementById('teams-result');
const matchTeams = document.getElementById('match-teams');
const teamButtons = document.querySelectorAll('.team-btn');
const rankingsList = document.getElementById('rankings-list');
const exportRecordsBtn = document.getElementById('export-records');
const exportRankingsBtn = document.getElementById('export-rankings');
const recordsList = document.getElementById('records-list');

// 初始化页面
function init() {
    // 删除 teams-result 元素
    const teamsResultElement = document.getElementById('teams-result');
    if (teamsResultElement) {
        teamsResultElement.remove();
    }
    // 导航按钮事件监听
    navButtons.addTeacher.addEventListener('click', () => showSection('addTeacher'));
    navButtons.teamMatch.addEventListener('click', () => showSection('teamMatch'));
    navButtons.viewRecords.addEventListener('click', () => showSection('viewRecords'));
    navButtons.viewRankings.addEventListener('click', () => showSection('viewRankings'));

    // 添加教师按钮事件监听
    addTeacherBtn.addEventListener('click', addTeacher);
    teacherNameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTeacher();
    });

    // 生成队伍按钮事件监听
    formTeamsBtn.addEventListener('click', createManualTeams);

    // 比赛结果按钮事件监听
    teamButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const winningTeam = e.currentTarget.dataset.team;
            recordMatchResult(winningTeam);
        });
    });

    // 导出记录按钮事件监听
    exportRecordsBtn.addEventListener('click', exportToExcel);

    // 显示初始页面
    showSection('addTeacher');

    // 从本地存储加载数据
    loadData();

    // 更新教师列表显示
    updateTeachersList();

    // 更新排名显示
    updateRankings();
}

// 显示指定部分，隐藏其他部分
function showSection(sectionName) {
    Object.keys(sections).forEach(key => {
        sections[key].classList.add('hidden');
    });
    sections[sectionName].classList.remove('hidden');

    // 如果显示组队与比赛部分，填充下拉框
    if (sectionName === 'teamMatch') {
        populateTeamDropdowns();
        if (teams.length < 2) {
            matchTeams.innerHTML = '<p>请先组队</p>';
        } else {
            displayTeamsForMatch();
        }
    }

    // 如果显示比赛记录部分，更新记录
    if (sectionName === 'viewRecords') {
        console.log('切换到比赛记录标签');
        displayMatchRecords();
    }

    // 如果显示排名部分，更新排名
    if (sectionName === 'viewRankings') {
        updateRankings();
    }
}

// 添加教师
function addTeacher() {
    const name = teacherNameInput.value.trim();
    if (name && !teachers.some(teacher => teacher.name === name)) {
        teachers.push({
            id: Date.now(),
            name: name,
            score: 0
        });
        teacherNameInput.value = '';
        updateTeachersList();
        saveData();
    } else if (teachers.some(teacher => teacher.name === name)) {
        alert('该教师已存在');
    } else {
        alert('请输入教师姓名');
    }
}

// 更新教师列表显示
function updateTeachersList() {
    teachersList.innerHTML = '';
    if (teachers.length === 0) {
        teachersList.innerHTML = '<p>暂无教师信息</p>';
        return;
    }

    const table = document.createElement('table');
    table.className = 'teachers-table';
    table.innerHTML = `
        <thead>
            <tr>
                <th>教师姓名</th>
                <th>积分</th>
            </tr>
        </thead>
        <tbody>
            ${teachers.map(teacher => `
                <tr>
                    <td>${teacher.name}</td>
                    <td>${teacher.score}</td>
                </tr>
            `).join('')}
        </tbody>
    `;

    teachersList.appendChild(table);
}

// 从本地存储加载数据
function loadData() {
    const savedTeachers = localStorage.getItem('badmintonTeachers');
    const savedTeams = localStorage.getItem('badmintonTeams');
    const savedMatchHistory = localStorage.getItem('badmintonMatchHistory');

    if (savedTeachers) {
        teachers = JSON.parse(savedTeachers);
    }

    if (savedTeams) {
        teams = JSON.parse(savedTeams);
    }

    if (savedMatchHistory) {
        matchHistory = JSON.parse(savedMatchHistory);
    }
}

// 填充队伍选择下拉框
function populateTeamDropdowns() {
    const teamSelects = [
        document.getElementById('team1-player1'),
        document.getElementById('team1-player2'),
        document.getElementById('team2-player1'),
        document.getElementById('team2-player2')
    ];

    // 清空所有下拉框
    teamSelects.forEach(select => {
        select.innerHTML = '<option value="">选择教师</option>';
    });

    // 为每个下拉框添加教师选项
    teachers.forEach(teacher => {
        const option = document.createElement('option');
        option.value = teacher.name;
        option.textContent = teacher.name;

        teamSelects.forEach(select => {
            const clone = option.cloneNode(true);
            select.appendChild(clone);
        });
    });

    // 添加事件监听器防止重复选择
    teamSelects.forEach(select => {
        select.addEventListener('change', function() {
            const selectedValues = teamSelects
                .filter(s => s.value)
                .map(s => s.value);

            teamSelects.forEach(s => {
                Array.from(s.options).forEach(option => {
                    if (option.value && selectedValues.includes(option.value) && option.value !== s.value) {
                        option.disabled = true;
                    } else if (option.value) {
                        option.disabled = false;
                    }
                });
            });
        });
    });
}

// 人工创建队伍
function createManualTeams() {
    const team1Player1 = document.getElementById('team1-player1').value;
    const team1Player2 = document.getElementById('team1-player2').value;
    const team2Player1 = document.getElementById('team2-player1').value;
    const team2Player2 = document.getElementById('team2-player2').value;

    // 验证所有选手都已选择且不重复
    const allPlayers = [team1Player1, team1Player2, team2Player1, team2Player2];
    if (allPlayers.some(p => !p)) {
        alert('请选择所有队伍成员');
        return;
    }

    if (new Set(allPlayers).size !== 4) {
        alert('不能选择重复的教师');
        return;
    }

    // 创建队伍
    teams = [
        { id: 1, members: [team1Player1, team1Player2] },
        { id: 2, members: [team2Player1, team2Player2] }
    ];

    // 设置当前比赛队伍
    currentMatchTeams = {
        team1: teams[0],
        team2: teams[1]
    };

    // 显示队伍
    displayTeams();

    // 显示比赛队伍
    matchTeams.innerHTML = `
        <div class="team">
            <h3>队伍 1</h3>
            <div class="team-members">
                ${teams[0].members.map(member => `<div class="team-member">${member}</div>`).join('')}
            </div>
        </div>
        <div class="team">
            <h3>队伍 2</h3>
            <div class="team-members">
                ${teams[1].members.map(member => `<div class="team-member">${member}</div>`).join('')}
            </div>
        </div>
    `;

    saveData();
}

// 显示队伍
function displayTeams() {
    const teamsResult = document.createElement('div');
    teamsResult.id = 'teams-result';
    if (teams.length === 0) {
        teamsResult.innerHTML = '<p>暂无队伍信息</p>';
    } else {
        teams.forEach(team => {
            const teamElement = document.createElement('div');
            teamElement.className = 'team';
            teamElement.innerHTML = `
                <h3>队伍 ${team.id}</h3>
                <div class="team-members">
                    ${team.members.map(member => `<div class="team-member">${member}</div>`).join('')}
                </div>
            `;
            teamsResult.appendChild(teamElement);
        });
    }

    // 将队伍结果添加到页面
    const teamMatchSection = document.getElementById('team-match-section');
    const existingTeamsResult = document.getElementById('teams-result');
    if (existingTeamsResult) {
        existingTeamsResult.replaceWith(teamsResult);
    } else {
        const matchSection = document.querySelector('.match-section');
        teamMatchSection.insertBefore(teamsResult, matchSection);
    }
}

// 为比赛显示队伍
function displayTeamsForMatch() {
    if (!currentMatchTeams) {
        matchTeams.innerHTML = '<p>请先组队</p>';
        return;
    }

    const team1 = currentMatchTeams.team1;
    const team2 = currentMatchTeams.team2;

    matchTeams.innerHTML = `
        <div class="team">
            <h3>队伍 ${team1.id}</h3>
            <div class="team-members">
                ${team1.members.map(member => `<div class="team-member">${member}</div>`).join('')}
            </div>
        </div>
        <div class="versus">VS</div>
        <div class="team">
            <h3>队伍 ${team2.id}</h3>
            <div class="team-members">
                ${team2.members.map(member => `<div class="team-member">${member}</div>`).join('')}
            </div>
        </div>
        <div class="result-buttons">
            <button class="team-btn" data-team="team1">队伍 ${team1.id} 胜</button>
            <button class="team-btn" data-team="team2">队伍 ${team2.id} 胜</button>
        </div>
    `;

    // 重新绑定按钮事件
    const newTeamButtons = document.querySelectorAll('.team-btn');
    newTeamButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const winningTeam = e.currentTarget.dataset.team;
            recordMatchResult(winningTeam);
        });
    });
}

// 记录比赛结果
function recordMatchResult(winningTeam) {
    if (!currentMatchTeams) {
        alert('请先选择比赛队伍');
        return;
    }

    const now = new Date();
    const matchTime = now.toLocaleString();
    const team1 = currentMatchTeams.team1;
    const team2 = currentMatchTeams.team2;
    let winner, loser;

    if (winningTeam === 'team1') {
        winner = team1;
        loser = team2;
    } else {
        winner = team2;
        loser = team1;
    }

    // 为获胜队伍的每位教师加3分
    winner.members.forEach(member => {
        const teacher = teachers.find(t => t.name === member);
        if (teacher) {
            teacher.score += 3;
        }
    });

    // 为失败队伍的每位教师加1分
    loser.members.forEach(member => {
        const teacher = teachers.find(t => t.name === member);
        if (teacher) {
            teacher.score += 1;
        }
    });

    // 记录比赛历史（保持队伍1和队伍2的原始顺序）
    const matchRecord = {
        id: Date.now(),
        time: matchTime,
        teams: [{
            name: `队伍 ${team1.id}`,
            teachers: team1.members.map(name => teachers.find(t => t.name === name)),
            score: team1.id === winner.id ? 3 : 1
        }, {
            name: `队伍 ${team2.id}`,
            teachers: team2.members.map(name => teachers.find(t => t.name === name)),
            score: team2.id === winner.id ? 3 : 1
        }],
        winner: `队伍 ${winner.id}`
    };

    matchHistory.push(matchRecord);

    // 更新排名
    updateRankings();

    // 保存数据
    saveData();

    // 显示比赛结果
    // 构建获胜队伍成员加分详情
    let winnerDetails = '';
    winner.members.forEach(member => {
        winnerDetails += `${member} +3分<br>`;
    });
    
    // 构建失败队伍成员加分详情
    let loserDetails = '';
    loser.members.forEach(member => {
        loserDetails += `${member} +1分<br>`;
    });
    
    matchTeams.innerHTML = `
        <div class="match-result">
            <p>比赛结果:</p>
            <p>${`队伍 ${winner.id}`} 胜 ${`队伍 ${loser.id}`}</p>
            <p>加分情况:</p>
            <p>${`队伍 ${winner.id}`}:</p>
            <p>${winnerDetails}</p>
            <p>${`队伍 ${loser.id}`}:</p>
            <p>${loserDetails}</p>
        </div>
    `;

    // 清空当前比赛队伍数据，防止重复记录
    currentMatchTeams = null;

    // 显示比赛记录
    displayMatchRecords();
}

// 显示比赛记录
function displayMatchRecords() {
    const recordsList = document.getElementById('records-list');
    if (matchHistory.length === 0) {
        recordsList.innerHTML = '<p>暂无比赛记录</p>';
        return;
    }

    let recordsHTML = `
        <table class="records-table">
            <thead>
                <tr>
                    <th>比赛时间</th>
                    <th>队伍1</th>
                    <th>队伍2</th>
                    <th>获胜队伍</th>
                    <th>加分情况</th>
                    <th>操作</th>
                </tr>
            </thead>
            <tbody>
    `;

    matchHistory.forEach(record => {
        const team1 = record.teams[0];
        const team2 = record.teams[1];
        const winner = record.winner;

        // 构建队伍成员字符串
        const team1Teachers = team1.teachers.map(t => t.name).join(', ');
        const team2Teachers = team2.teachers.map(t => t.name).join(', ');

        // 构建加分情况HTML
        let scoreDetails = '';
        // 队伍1加分情况
        team1.teachers.forEach(teacher => {
            scoreDetails += `${teacher.name} +${team1.score}分<br>`;
        });
        // 队伍2加分情况
        team2.teachers.forEach(teacher => {
            scoreDetails += `${teacher.name} +${team2.score}分<br>`;
        });

        recordsHTML += `
                <tr data-id="${record.id}">
                    <td>${record.time}</td>
                    <td>${team1Teachers}</td>
                    <td>${team2Teachers}</td>
                    <td>${winner}</td>
                    <td>${scoreDetails}</td>
                    <td><button class="delete-record-btn" data-id="${record.id}">删除</button></td>
                </tr>
        `;
    });

    recordsHTML += `
            </tbody>
        </table>
    `;

    recordsList.innerHTML = recordsHTML;

    // 绑定删除按钮事件
    document.querySelectorAll('.delete-record-btn').forEach(button => {
        button.addEventListener('click', function() {
            const recordId = parseInt(this.dataset.id);
            deleteMatchRecord(recordId);
        });
    });
}

// 删除比赛记录
function deleteMatchRecord(recordId) {
    if (confirm('确定要删除这条比赛记录吗？')) {
        // 找到要删除的记录索引
        const recordIndex = matchHistory.findIndex(record => record.id === recordId);
        if (recordIndex !== -1) {
            const recordToDelete = matchHistory[recordIndex];
            
            // 回滚积分
            recordToDelete.teams.forEach(team => {
                team.teachers.forEach(teacher => {
                    if (teacher && teacher.name) {
                        const t = teachers.find(t => t.name === teacher.name);
                        if (t) {
                            t.score -= team.score;
                        }
                    }
                });
            });
            
            // 删除记录
            matchHistory.splice(recordIndex, 1);
            
            // 更新显示
            displayMatchRecords();
            updateRankings();
            
            // 保存数据
            saveData();
        }
    }
}

// 导出比赛记录到Excel
function exportToExcel() {
    if (matchHistory.length === 0) {
        alert('没有比赛记录可导出');
        return;
    }

    // 准备导出数据
    const wsData = [
        ['比赛时间', '队伍1名称', '队伍1成员', '队伍2名称', '队伍2成员', '获胜队伍', '队伍1加分', '队伍2加分']
    ];

    matchHistory.forEach(record => {
        const team1 = record.teams[0];
        const team2 = record.teams[1];
        const winner = record.winner;

        // 构建队伍1成员加分详情
        let team1ScoreDetails = '';
        team1.teachers.forEach(teacher => {
            team1ScoreDetails += `${teacher.name} +${team1.score}分, `;
        });
        team1ScoreDetails = team1ScoreDetails.slice(0, -2); // 移除末尾的逗号和空格
        
        // 构建队伍2成员加分详情
        let team2ScoreDetails = '';
        team2.teachers.forEach(teacher => {
            team2ScoreDetails += `${teacher.name} +${team2.score}分, `;
        });
        team2ScoreDetails = team2ScoreDetails.slice(0, -2); // 移除末尾的逗号和空格
        
        wsData.push([
            record.time,
            team1.name,
            team1.teachers.map(t => t.name).join(', '),
            team2.name,
            team2.teachers.map(t => t.name).join(', '),
            winner,
            team1ScoreDetails,
            team2ScoreDetails
        ]);
    });

    // 创建工作簿和工作表
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(wsData);

    // 添加工作表到工作簿
    XLSX.utils.book_append_sheet(wb, ws, '比赛记录');

    // 导出Excel文件
    XLSX.writeFile(wb, '羽毛球比赛记录.xlsx');
}

// 更新排名
function updateRankings() {
    const rankingsList = document.getElementById('rankings-list');
    if (teachers.length === 0) {
        rankingsList.innerHTML = '<p>暂无排名信息</p>';
        return;
    }

    // 按积分排序
    const sortedTeachers = [...teachers].sort((a, b) => b.score - a.score);

    // 创建排名表格
    const table = document.createElement('table');
    table.className = 'rankings-table';
    table.innerHTML = `
        <thead>
            <tr>
                <th>排名</th>
                <th>教师姓名</th>
                <th>积分</th>
            </tr>
        </thead>
        <tbody>
            ${sortedTeachers.map((teacher, index) => `
                <tr>
                    <td>${index + 1}</td>
                    <td>${teacher.name}</td>
                    <td>${teacher.score}</td>
                </tr>
            `).join('')}
        </tbody>
    `;

    rankingsList.innerHTML = '';
    rankingsList.appendChild(table);
}

// 保存数据到本地存储
function saveData() {
    localStorage.setItem('badmintonTeachers', JSON.stringify(teachers));
    localStorage.setItem('badmintonTeams', JSON.stringify(teams));
    localStorage.setItem('badmintonMatchHistory', JSON.stringify(matchHistory));
}

// 初始化应用
init();