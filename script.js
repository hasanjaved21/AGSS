document.addEventListener('DOMContentLoaded', () => {
    // ---- DOM Elements ----
    const welcomeView = document.getElementById('welcome-view');
    const publicView = document.getElementById('public-view');
    const adminView = document.getElementById('admin-view');
    const backToWelcomeBtn = document.getElementById('back-to-welcome-btn');
    const publicClassTitle = document.getElementById('public-class-title');
    const classBtns = document.querySelectorAll('.class-btn');
    let selectedClass = null;

    const mainHeader = document.getElementById('main-header');
    const mainFooter = document.getElementById('main-footer');
    const loginBtn = document.getElementById('login-btn');
    const loginModal = document.getElementById('login-modal');
    const closeLogin = document.getElementById('close-login');
    const loginForm = document.getElementById('login-form');
    const loginError = document.getElementById('login-error');
    const logoutBtn = document.getElementById('logout-btn');
    const viewSiteBtn = document.getElementById('view-site-btn');

    // Enrollment Elements
    const enrollModal = document.getElementById('enroll-modal');
    const closeEnroll = document.getElementById('close-enroll');
    const enrollForm = document.getElementById('enroll-form');
    const prevSchoolDetails = document.getElementById('enroll-prev-school-details');
    const enrollPrevSchoolName = document.getElementById('enroll-prev-school-name');
    const enrollPrevPercentage = document.getElementById('enroll-prev-percentage');

    // Site Details Elements
    const schoolLogo = document.getElementById('school-logo');
    const schoolName = document.getElementById('school-name');
    const headerText = document.getElementById('header-text');

    // Admin Settings Form Elements
    const settingsForm = document.getElementById('settings-form');
    const editSchoolName = document.getElementById('edit-school-name');
    const editHeaderText = document.getElementById('edit-header-text');
    const editWelcomeBg = document.getElementById('edit-welcome-bg');
    const editLogo = document.getElementById('edit-logo');
    const logoPreview = document.getElementById('logo-preview');
    const settingsSuccess = document.getElementById('settings-success');

    // Admin Upload Form Elements
    const uploadForm = document.getElementById('upload-form');
    const pdfTitle = document.getElementById('pdf-title');
    const pdfClass = document.getElementById('pdf-class');
    const pdfCategory = document.getElementById('pdf-category');
    const pdfFile = document.getElementById('pdf-file');
    const uploadSuccess = document.getElementById('upload-success');
    
    // Lists & Tables
    const adminDocList = document.getElementById('admin-doc-list');
    const noDocsMsg = document.getElementById('no-docs-msg');

    // Admin Update Elements
    const updateForm = document.getElementById('update-form');
    const updateTextInput = document.getElementById('update-text');
    const updateImageInput = document.getElementById('update-image');
    const updatePreview = document.getElementById('update-preview');
    const clearUpdateImgBtn = document.getElementById('clear-update-img-btn');
    const updateSuccess = document.getElementById('update-success');
    let latestUpdateImageBase64 = "";

    // Default Site Settings
    const defaultSettings = {
        name: "Ali Grammar Secondary School",
        header: "Education For All",
        logo: "", // empty base64 string
        welcomeBg: ""
    };

    // ---- Initialize ----
    
    // Set current year in footer
    document.getElementById('current-year').textContent = new Date().getFullYear();

    // Check login state
    const isLoggedIn = sessionStorage.getItem('agss_admin') === 'true';
    if (isLoggedIn) {
        showAdminView();
    } else {
        showWelcomeView();
    }

    loadSiteSettings();
    loadDocuments();
    loadLatestUpdate();

    // ---- Event Listeners ----

    // Header logic for mobile: Hide when scrolling down, only show when at the absolute top
    window.addEventListener('scroll', () => {
        if (window.innerWidth <= 768) {
            if (window.scrollY > 60) {
                // Scrolled down away from top
                if(mainHeader) mainHeader.classList.add('header-hidden');
            } else if (window.scrollY <= 10) {
                // Reached the absolute top
                if(mainHeader) mainHeader.classList.remove('header-hidden');
            }
        } else {
            if(mainHeader) mainHeader.classList.remove('header-hidden');
        }
    });

    // Enroll Now
    const enrollNowBtn = document.getElementById('enroll-now-btn');
    if(enrollNowBtn && enrollModal) {
        enrollNowBtn.addEventListener('click', () => {
            enrollModal.style.display = 'flex';
        });
    }

    if (closeEnroll && enrollModal && enrollForm) {
        closeEnroll.addEventListener('click', () => {
            enrollModal.style.display = 'none';
            enrollForm.reset();
            prevSchoolDetails.style.display = 'none';
            enrollPrevSchoolName.removeAttribute('required');
            enrollPrevPercentage.removeAttribute('required');
        });
    }

    const studentStatusRadios = document.querySelectorAll('input[name="student-status"]');
    studentStatusRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.value === 'Previous School') {
                prevSchoolDetails.style.display = 'block';
                enrollPrevSchoolName.setAttribute('required', 'true');
                enrollPrevPercentage.setAttribute('required', 'true');
            } else {
                prevSchoolDetails.style.display = 'none';
                enrollPrevSchoolName.removeAttribute('required');
                enrollPrevPercentage.removeAttribute('required');
            }
        });
    });

    if (enrollForm) {
        enrollForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const sName = document.getElementById('enroll-student-name').value;
            const fName = document.getElementById('enroll-father-name').value;
            const age = document.getElementById('enroll-age').value;
            const phone = document.getElementById('enroll-phone').value;
            
            let status = 'Fresh';
            studentStatusRadios.forEach(radio => {
                if (radio.checked) {
                    status = radio.value;
                }
            });

            let message = `*New Enrollment Application*\n\n`;
            message += `*Student Name:* ${sName}\n`;
            message += `*Father's Name:* ${fName}\n`;
            message += `*Age:* ${age}\n`;
            message += `*Phone:* ${phone}\n`;
            message += `*Status:* ${status}\n`;
            
            if (status === 'Previous School') {
                message += `*Previous School Name:* ${enrollPrevSchoolName.value}\n`;
                message += `*Percentage of Previous Class:* ${enrollPrevPercentage.value}\n`;
            }

            const encodedMessage = encodeURIComponent(message);
            const whatsappNumber = '923172158715';
            const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
            
            window.open(whatsappUrl, '_blank');
            
            enrollModal.style.display = 'none';
            enrollForm.reset();
            prevSchoolDetails.style.display = 'none';
            enrollPrevSchoolName.removeAttribute('required');
            enrollPrevPercentage.removeAttribute('required');
        });
    }

    // Class selection
    classBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            selectedClass = btn.getAttribute('data-class');
            publicClassTitle.textContent = selectedClass + " - Academic Portal";
            backToWelcomeBtn.classList.remove('view-hidden');
            showPublicView();
            loadDocuments();
        });
    });

    backToWelcomeBtn.addEventListener('click', () => {
        selectedClass = null;
        backToWelcomeBtn.classList.add('view-hidden');
        showWelcomeView();
    });

    // Auth flows
    loginBtn.addEventListener('click', () => {
        loginModal.style.display = 'flex';
    });

    closeLogin.addEventListener('click', () => {
        loginModal.style.display = 'none';
        loginError.style.display = 'none';
        loginForm.reset();
    });

    window.addEventListener('click', (e) => {
        if (e.target === loginModal) {
            loginModal.style.display = 'none';
        }
        if (enrollModal && e.target === enrollModal) {
            enrollModal.style.display = 'none';
            enrollForm.reset();
            prevSchoolDetails.style.display = 'none';
            if (enrollPrevSchoolName) enrollPrevSchoolName.removeAttribute('required');
            if (enrollPrevPercentage) enrollPrevPercentage.removeAttribute('required');
        }
    });

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const u = document.getElementById('username').value;
        const p = document.getElementById('password').value;

        if (u === 'agss' && p === 'agss76') {
            sessionStorage.setItem('agss_admin', 'true');
            loginModal.style.display = 'none';
            loginError.style.display = 'none';
            loginForm.reset();
            showAdminView();
        } else {
            loginError.textContent = 'Invalid username or password.';
            loginError.style.display = 'block';
        }
    });

    logoutBtn.addEventListener('click', () => {
        sessionStorage.removeItem('agss_admin');
        showWelcomeView();
    });

    viewSiteBtn.addEventListener('click', () => {
        // Toggle view but stay logged in
        showWelcomeView();
        // Change login icon to a dashboard icon for easy return
        loginBtn.innerHTML = '<i class="fa-solid fa-gauge"></i>';
        loginBtn.title = "Back to Dashboard";
        
        loginBtn.onclick = function overrideClick() {
            if(sessionStorage.getItem('agss_admin') === 'true') {
                showAdminView();
            } else {
                loginModal.style.display = 'flex';
            }
        };
    });

    // Reset login button functionality when going to public view natively
    function resetLoginBtn() {
        loginBtn.innerHTML = '<i class="fa-solid fa-user-tie"></i>';
        loginBtn.title = "Admin Login";
        loginBtn.onclick = null;
    }

    // Site Settings Form
    editWelcomeBg.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(event) {
                editWelcomeBg.setAttribute('data-base64', event.target.result);
            };
            reader.readAsDataURL(file);
        }
    });

    editLogo.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(event) {
                logoPreview.src = event.target.result;
                logoPreview.classList.remove('hidden-img');
            };
            reader.readAsDataURL(file);
        }
    });

    settingsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const settings = {
            name: editSchoolName.value || defaultSettings.name,
            header: editHeaderText.value || defaultSettings.header,
            logo: logoPreview.src && !logoPreview.src.endsWith(window.location.pathname) ? logoPreview.src : defaultSettings.logo,
            welcomeBg: editWelcomeBg.getAttribute('data-base64') || JSON.parse(localStorage.getItem('agss_settings'))?.welcomeBg || defaultSettings.welcomeBg
        };

        localStorage.setItem('agss_settings', JSON.stringify(settings));
        
        settingsSuccess.textContent = "Settings saved successfully!";
        settingsSuccess.style.display = 'block';
        setTimeout(() => { settingsSuccess.style.display = 'none'; }, 3000);

        applySettings(settings);
    });

    // PDF Upload Form
    uploadForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const title = pdfTitle.value.trim();
        const docClass = pdfClass.value;
        const category = pdfCategory.value;
        const file = pdfFile.files[0];

        if (!title || !file) return;

        try {
            // Read file as ArrayBuffer using FileReader
            // to store in IndexedDB via localforage
            const reader = new FileReader();
            
            reader.onload = async function(event) {
                const base64Data = event.target.result; // Data URL for direct download link
                
                const newDoc = {
                    id: 'doc_' + Date.now(),
                    title: title,
                    classLevel: docClass,
                    category: category,
                    dataUrl: base64Data,
                    dateAdded: new Date().toLocaleDateString('en-GB')
                };

                // Get existing docs
                let docs = await localforage.getItem('agss_documents') || [];
                docs.push(newDoc);
                await localforage.setItem('agss_documents', docs);

                uploadSuccess.textContent = "Document uploaded successfully!";
                uploadSuccess.style.display = 'block';
                setTimeout(() => { uploadSuccess.style.display = 'none'; }, 3000);
                
                uploadForm.reset();
                
                // Refresh views
                loadDocuments();
            };
            
            reader.readAsDataURL(file);

        } catch (error) {
            console.error("Error uploading file:", error);
            alert("Failed to upload document. File might be too large.");
        }
    });

    // Latest Update Form Logic
    if (updateImageInput) {
        updateImageInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    latestUpdateImageBase64 = event.target.result;
                    if(updatePreview) {
                        updatePreview.src = event.target.result;
                        updatePreview.classList.remove('hidden-img');
                    }
                    if(clearUpdateImgBtn) clearUpdateImgBtn.classList.remove('view-hidden');
                };
                reader.readAsDataURL(file);
            }
        });
    }

    if (clearUpdateImgBtn) {
        clearUpdateImgBtn.addEventListener('click', () => {
            latestUpdateImageBase64 = "";
            if(updatePreview) {
                updatePreview.src = "";
                updatePreview.classList.add('hidden-img');
            }
            clearUpdateImgBtn.classList.add('view-hidden');
            if(updateImageInput) updateImageInput.value = "";
        });
    }

    if (updateForm) {
        updateForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const textContent = updateTextInput ? updateTextInput.value.trim() : "";
            
            if (!textContent && !latestUpdateImageBase64) {
                alert("Please provide either text or an image for the update.");
                return;
            }

            const updateData = {
                text: textContent,
                image: latestUpdateImageBase64,
                date: new Date().toLocaleDateString('en-GB') + ' ' + new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: 'numeric', hour12: true })
            };

            localStorage.setItem('agss_latest_update', JSON.stringify(updateData));
            
            if(updateSuccess) {
                updateSuccess.textContent = "Update published successfully!";
                updateSuccess.style.display = 'block';
                setTimeout(() => { updateSuccess.style.display = 'none'; }, 3000);
            }
            
            loadLatestUpdate();
        });
    }


    // ---- Helper Functions ----

    function showWelcomeView() {
        if(mainHeader) mainHeader.classList.remove('view-hidden');
        if(mainFooter) mainFooter.classList.remove('view-hidden');
        publicView.classList.remove('view-active');
        publicView.classList.add('view-hidden');
        adminView.classList.remove('view-active');
        adminView.classList.add('view-hidden');
        
        welcomeView.classList.remove('view-hidden');
        welcomeView.classList.add('view-active');
        resetLoginBtn();
    }

    function showAdminView() {
        if(mainHeader) mainHeader.classList.add('view-hidden');
        if(mainFooter) mainFooter.classList.add('view-hidden');
        welcomeView.classList.remove('view-active');
        welcomeView.classList.add('view-hidden');
        publicView.classList.remove('view-active');
        publicView.classList.add('view-hidden');
        
        adminView.classList.remove('view-hidden');
        adminView.classList.add('view-active');
        
        populateSettingsForm();
        loadAdminDocumentsTable();
    }

    function showPublicView() {
        if(mainHeader) mainHeader.classList.remove('view-hidden');
        if(mainFooter) mainFooter.classList.remove('view-hidden');
        adminView.classList.remove('view-active');
        adminView.classList.add('view-hidden');
        welcomeView.classList.remove('view-active');
        welcomeView.classList.add('view-hidden');
        
        publicView.classList.remove('view-hidden');
        publicView.classList.add('view-active');
        
        resetLoginBtn();
    }

    function loadSiteSettings() {
        const settingsStr = localStorage.getItem('agss_settings');
        if (settingsStr) {
            try {
                const settings = JSON.parse(settingsStr);
                applySettings(settings);
            } catch (e) {
                applySettings(defaultSettings);
            }
        } else {
            applySettings(defaultSettings);
        }
    }

    function applySettings(settings) {
        schoolName.textContent = settings.name;
        headerText.textContent = settings.header;
        
        if (settings.welcomeBg) {
            const welcomeHeaderBg = document.querySelector('.welcome-header-bg');
            if(welcomeHeaderBg) {
                welcomeHeaderBg.style.backgroundImage = `linear-gradient(rgba(30, 58, 138, 0.7), rgba(30, 58, 138, 0.7)), url(${settings.welcomeBg})`;
                welcomeHeaderBg.style.backgroundSize = 'cover';
                welcomeHeaderBg.style.backgroundPosition = 'center';
            }
        }

        if (settings.logo && settings.logo.length > 50) {
            schoolLogo.src = settings.logo;
            schoolLogo.classList.remove('hidden-img');
        } else {
            schoolLogo.classList.add('hidden-img');
        }
    }

    function populateSettingsForm() {
        const settingsStr = localStorage.getItem('agss_settings');
        if (settingsStr) {
            try {
                const settings = JSON.parse(settingsStr);
                editSchoolName.value = settings.name;
                editHeaderText.value = settings.header;
                
                if (settings.logo && settings.logo.length > 50) {
                    logoPreview.src = settings.logo;
                    logoPreview.classList.remove('hidden-img');
                }
            } catch (e) {
                console.error("Error populating settings");
            }
        }
    }

    async function loadDocuments() {
        try {
            const docs = await localforage.getItem('agss_documents') || [];
            
            // Re-render Public Lists
            const filteredDocs = docs.filter(d => !selectedClass || d.classLevel === selectedClass || d.classLevel === 'All');
            renderPublicList('list-timetable', filteredDocs.filter(d => d.category === 'timetable'));
            renderPublicList('list-syllabus', filteredDocs.filter(d => d.category === 'syllabus'));
            renderPublicList('list-pastpapers', filteredDocs.filter(d => d.category === 'pastpapers'));
            renderPublicList('list-entrytest', filteredDocs.filter(d => d.category === 'entrytest'));

            // Re-render Admin Table if active
            if (sessionStorage.getItem('agss_admin') === 'true') {
                loadAdminDocumentsTable(docs);
            }

        } catch (error) {
            console.error("Error loading documents:", error);
        }
    }

    function renderPublicList(containerId, docs) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';

        if (docs.length === 0) {
            container.innerHTML = '<p class="empty-state">No files available yet.</p>';
            return;
        }

        docs.forEach(doc => {
            const a = document.createElement('a');
            a.href = doc.dataUrl;
            a.download = doc.title + '.pdf';
            a.className = 'pdf-item glass-effect';
            
            a.innerHTML = `
                <div class="pdf-item-title">
                    <i class="fa-solid fa-file-pdf"></i>
                    <span>${doc.title}</span>
                </div>
                <i class="fa-solid fa-download"></i>
            `;
            container.appendChild(a);
        });
    }

    async function loadAdminDocumentsTable(cachedDocs = null) {
        try {
            let docs = cachedDocs;
            if (!docs) {
                docs = await localforage.getItem('agss_documents') || [];
            }
            
            adminDocList.innerHTML = '';

            if (docs.length === 0) {
                noDocsMsg.style.display = 'block';
            } else {
                noDocsMsg.style.display = 'none';
                
                const categoryNames = {
                    'timetable': 'School Timetable',
                    'syllabus': 'Syllabus',
                    'pastpapers': 'Past Papers',
                    'entrytest': 'Entry Test Papers'
                };

                // Sort newest first
                docs.sort((a,b) => {
                    return Number(b.id.split('_')[1]) - Number(a.id.split('_')[1]);
                });

                docs.forEach(doc => {
                    const tr = document.createElement('tr');
                    
                    tr.innerHTML = `
                        <td><strong>${doc.title}</strong></td>
                        <td><span class="badge badge-class">${doc.classLevel || 'All'}</span></td>
                        <td>${categoryNames[doc.category]}</td>
                        <td>${doc.dateAdded}</td>
                        <td>
                            <button class="btn-delete" title="Delete Document" data-id="${doc.id}">
                                <i class="fa-solid fa-trash-can"></i>
                            </button>
                        </td>
                    `;
                    
                    adminDocList.appendChild(tr);
                });

                // Attach deleters
                const deleteBtns = document.querySelectorAll('.btn-delete');
                deleteBtns.forEach(btn => {
                    btn.addEventListener('click', function() {
                        deleteDocument(this.getAttribute('data-id'));
                    });
                });
            }
            
        } catch (error) {
            console.error("Error loading admin table:", error);
        }
    }

    async function deleteDocument(id) {
        if (!confirm("Are you sure you want to delete this document?")) return;
        
        try {
            let docs = await localforage.getItem('agss_documents') || [];
            docs = docs.filter(doc => doc.id !== id);
            await localforage.setItem('agss_documents', docs);
            
            // Reload all lists
            loadDocuments();
        } catch (error) {
            console.error("Error deleting document:", error);
            alert("Failed to delete document.");
        }
    }

    function loadLatestUpdate() {
        const updateDataStr = localStorage.getItem('agss_latest_update');
        const updateContainer = document.getElementById('latest-update-content');
        
        if (updateDataStr && updateContainer) {
            try {
                const updateData = JSON.parse(updateDataStr);
                let html = `<div class="update-date"><i class="fa-solid fa-clock"></i> ${updateData.date}</div>`;
                if (updateData.text) {
                    html += `<div class="update-text">${updateData.text.replace(/\n/g, '<br>')}</div>`;
                }
                if (updateData.image) {
                    html += `<img src="${updateData.image}" class="update-image" alt="Latest Update Image">`;
                }
                
                updateContainer.innerHTML = html;

                // Sync admin form if it's currently open and unmodified
                if(updateTextInput && updateTextInput.value === '' && updateData.text) {
                    updateTextInput.value = updateData.text;
                }
                if (updatePreview && !updatePreview.src && updateData.image) {
                    updatePreview.src = updateData.image;
                    updatePreview.classList.remove('hidden-img');
                    latestUpdateImageBase64 = updateData.image;
                    if(clearUpdateImgBtn) clearUpdateImgBtn.classList.remove('view-hidden');
                }
            } catch (e) {
                console.error("Error loading update", e);
            }
        }
    }

});
