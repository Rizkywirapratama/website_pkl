// script.js - Logika Final
document.addEventListener('DOMContentLoaded', () => {
    
    // ===============================================
    // FUNGSI UTAMA: LOGIKA STEPPER MODAL CLOSE
    // ===============================================
    let currentCloseStep = 1;

    // Fungsi validasi Stepper
    const validateCloseStep = (step) => {
        const fields = document.querySelectorAll(`#closeStep${step} [required]`);
        let isValid = true;
        
        fields.forEach(field => {
            if (field.type === 'file') {
                const fileCount = field.files.length;
                if (fileCount === 0 || fileCount > 3) {
                    field.classList.add('is-invalid');
                    isValid = false;
                } else {
                    field.classList.remove('is-invalid');
                }
            } else if (!field.value) {
                field.classList.add('is-invalid');
                isValid = false;
            } else {
                field.classList.remove('is-invalid');
            }
        });
        return isValid;
    }

    window.nextCloseStep = function(next) {
        if (validateCloseStep(currentCloseStep)) {
            document.getElementById(`closeStep${currentCloseStep}`).classList.add('d-none');
            document.getElementById(`closeStep${next}`).classList.remove('d-none');
            
            document.getElementById(`closeStep${currentCloseStep}Nav`).classList.remove('active');
            document.getElementById(`closeStep${currentCloseStep}Nav`).classList.add('completed');
            
            document.getElementById(`closeStep${next}Nav`).classList.add('active');
            
            currentCloseStep = next;
        }
    }

    window.prevCloseStep = function(prev) {
        document.getElementById(`closeStep${currentCloseStep}`).classList.add('d-none');
        document.getElementById(`closeStep${prev}`).classList.remove('d-none');
        
        document.getElementById(`closeStep${currentCloseStep}Nav`).classList.remove('active');
        document.getElementById(`closeStep${prev}Nav`).classList.remove('completed');
        document.getElementById(`closeStep${prev}Nav`).classList.add('active');

        currentCloseStep = prev;
    }
    
    // Reset Stepper saat modal ditutup
    const closeModalElement = document.getElementById('closeModal');
    if (closeModalElement) {
        closeModalElement.addEventListener('hidden.bs.modal', function () {
            document.getElementById('closeStep2').classList.add('d-none');
            document.getElementById('closeStep1').classList.remove('d-none');
            document.getElementById('closeStep2Nav').classList.remove('active', 'completed');
            document.getElementById('closeStep1Nav').classList.add('active');
            currentCloseStep = 1;
            document.getElementById('formCloseTicket').reset();
            
            document.querySelectorAll('#formCloseTicket .is-invalid').forEach(el => el.classList.remove('is-invalid'));
        });
    }


    // ===============================================
    // FUNGSI UMUM: OPEN TICKET BARU (input_tiket.html)
    // ===============================================
    const formOpen = document.getElementById('openTicketForm');
    if (formOpen) {
        formOpen.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const submitBtn = document.getElementById('submitBtnOpen');
            const btnText = document.getElementById('btnTextOpen');
            const spinner = document.getElementById('spinnerOpen');
            const alertMessage = document.getElementById('alertMessageOpen');

            submitBtn.disabled = true;
            btnText.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i> Memproses...';
            spinner.classList.remove('d-none');
            alertMessage.classList.add('d-none');

            const formData = new FormData(this);
            
            fetch('handle_open.php', { method: 'POST', body: formData })
            .then(response => response.json())
            .then(data => {
                const type = data.success ? 'success' : 'danger';
                const heading = data.success ? 'Tiket Berhasil Dibuka! 🎉' : 'Gagal Membuka Tiket! ❌';
                const message = data.message || 'Kesalahan tak terduga.';

                alertMessage.innerHTML = `<div class="alert alert-${type} border-0 shadow-sm animate-slide-in" role="alert"><h4 class="alert-heading">${heading}</h4><p>${message}</p></div>`;
                if (data.success) formOpen.reset();
                alertMessage.classList.remove('d-none');
            })
            .finally(() => {
                submitBtn.disabled = false;
                btnText.innerHTML = '<i class="fas fa-ticket-alt me-1"></i> Open Tiket Sekarang';
                spinner.classList.add('d-none');
            });
        });
    }

    // ===============================================
    // FUNGSI UMUM: DASHBOARD (data_tiket.html)
    // ===============================================
    const tiketTableBody = document.getElementById('tiketTableBody');
    if (tiketTableBody) {
        let originalData = [];
        const searchInput = document.getElementById('searchInput');

        const getStatusBadge = (status) => {
            if (status === 'CLOSED') return `<span class="badge badge-status status-closed"><i class="fas fa-check-circle me-1"></i> CLOSED</span>`;
            if (status === 'REOPEN') return `<span class="badge badge-status status-reopen"><i class="fas fa-exclamation-triangle me-1"></i> REOPEN</span>`;
            return `<span class="badge badge-status status-open"><i class="fas fa-circle-notch me-1"></i> OPEN</span>`;
        };
        
        const getActionButton = (tiket) => {
            let actions = '';
            if (tiket.status === 'OPEN' || tiket.status === 'REOPEN') {
                actions += `<button class="btn btn-sm btn-primary btn-close-action me-2" data-bs-toggle="modal" data-bs-target="#closeModal" data-id="${tiket.id}" data-number="${tiket.ticket_number}">Close</button>`;
            } 
            if (tiket.status === 'CLOSED') {
                actions += `<button class="btn btn-sm btn-danger btn-reopen-action me-2" data-id="${tiket.id}" data-number="${tiket.ticket_number}">Reopen</button>`;
            }
            actions += `<button class="btn btn-sm btn-info detail-btn text-white" data-bs-toggle="modal" data-bs-target="#detailModal" data-tiket='${JSON.stringify(tiket)}'><i class="fas fa-eye"></i></button>`;
            return actions;
        };


        const renderTable = (dataToRender) => {
            tiketTableBody.innerHTML = '';
            
            let countOpen = 0;
            let countClosed = 0;
            let countReopen = 0;

            if (dataToRender.length === 0) {
                tiketTableBody.innerHTML = '<tr><td colspan="6" class="text-center text-muted"><i class="fas fa-info-circle me-1"></i> Tidak ada data tiket.</td></tr>';
            } else {
                dataToRender.forEach((tiket, index) => {
                    if (tiket.status === 'OPEN') countOpen++;
                    else if (tiket.status === 'CLOSED') countClosed++;
                    else if (tiket.status === 'REOPEN') countReopen++;
                    
                    const row = tiketTableBody.insertRow();
                    row.className = 'animate-fade-in'; 
                    row.style.animationDelay = `${index * 0.05}s`; 
                    
                    row.innerHTML = `
                        <td>${tiket.id}</td>
                        <td><span class="badge bg-dark">${tiket.ticket_number}</span></td>
                        <td>${tiket.issue_type}</td>
                        <td>${tiket.open_date ? tiket.open_date.substring(0, 10) : '-'}</td>
                        <td>${getStatusBadge(tiket.status)}</td>
                        <td>${getActionButton(tiket)}</td>
                    `;
                });
            }

            document.getElementById('totalTiketCount').textContent = dataToRender.length;
            document.getElementById('countOpen').textContent = countOpen;
            document.getElementById('countClosed').textContent = countClosed;
            document.getElementById('countReopen').textContent = countReopen;
            
            attachModalListeners();
            attachCloseReopenListeners();
        };

        const fetchData = () => {
            fetch('get_data.php')
            .then(response => response.json())
            .then(data => {
                originalData = data;
                renderTable(originalData);
            })
            .catch(error => {
                tiketTableBody.innerHTML = '<tr><td colspan="6" class="text-center text-danger"><i class="fas fa-times-circle me-2"></i> Gagal memuat data dari server.</td></tr>';
            });
        };
        fetchData();

        searchInput.addEventListener('keyup', () => {
            const query = searchInput.value.toLowerCase();
            const filteredData = originalData.filter(tiket => {
                return tiket.ticket_number.toLowerCase().includes(query) || 
                       tiket.issue_type.toLowerCase().includes(query);
            });
            renderTable(filteredData);
        });

        // ===============================================
        // FUNGSI KHUSUS: REOPEN TICKET (Action)
        // ===============================================
        const attachCloseReopenListeners = () => {
            document.querySelectorAll('.btn-reopen-action').forEach(button => {
                button.addEventListener('click', function() {
                    const ticketId = this.getAttribute('data-id');
                    const ticketNumber = this.getAttribute('data-number');
                    
                    if (confirm(`Anda yakin ingin me-REOPEN Tiket ${ticketNumber}? Status tiket akan diubah menjadi REOPEN dan dokumentasi sebelumnya akan direset.`)) {
                        const formData = new FormData();
                        formData.append('id', ticketId);
                        formData.append('status_action', 'reopen');

                        fetch('handle_status.php', { method: 'POST', body: formData })
                        .then(response => response.json())
                        .then(data => {
                            alert(data.message);
                            if (data.success) fetchData(); 
                        })
                        .catch(error => {
                            alert('Gagal Reopen: Koneksi Error.');
                        });
                    }
                });
            });
            
            document.querySelectorAll('.btn-close-action').forEach(button => {
                button.addEventListener('click', function() {
                    const ticketId = this.getAttribute('data-id');
                    const ticketNumber = this.getAttribute('data-number');
                    
                    document.getElementById('modalCloseTicketNumber').textContent = ticketNumber;
                    document.getElementById('closeTicketId').value = ticketId;
                    document.getElementById('closeTicketNumber').value = ticketNumber;
                });
            });
        };

        // ===============================================
        // FUNGSI KHUSUS: SUBMIT CLOSE TICKET (Modal)
        // ===============================================
        const formCloseTicket = document.getElementById('formCloseTicket');
        const closeModalBootstrap = closeModalElement ? new bootstrap.Modal(closeModalElement) : null; 

        if(formCloseTicket) {
             formCloseTicket.addEventListener('submit', function(e) {
                e.preventDefault();
                
                if (!validateCloseStep(currentCloseStep)) {
                    alert('Harap lengkapi langkah dokumentasi foto.');
                    return;
                }

                const btnSubmitClose = document.getElementById('btnSubmitClose');
                const spinnerClose = document.getElementById('spinnerClose');
                btnSubmitClose.disabled = true;
                btnSubmitClose.textContent = 'Memproses...';
                spinnerClose.classList.remove('d-none');


                const formData = new FormData(this);
                formData.append('status_action', 'close'); 

                fetch('handle_status.php', { method: 'POST', body: formData })
                .then(response => response.json())
                .then(data => {
                    alert(data.message);
                    if (data.success) {
                        if(closeModalBootstrap) closeModalBootstrap.hide(); 
                        fetchData(); 
                    }
                })
                .catch(error => {
                    alert('Gagal Close: Koneksi Error.');
                })
                .finally(() => {
                    btnSubmitClose.disabled = false;
                    btnSubmitClose.textContent = 'Tutup Tiket';
                    spinnerClose.classList.add('d-none');
                });
            });
        }
       
        // ===============================================
        // FUNGSI KHUSUS: DETAIL MODAL
        // ===============================================
        const attachModalListeners = () => {
            document.querySelectorAll('.detail-btn').forEach(button => {
                button.addEventListener('click', function() {
                    const tiket = JSON.parse(this.getAttribute('data-tiket'));
                    
                    document.getElementById('modalTicketNumber').textContent = tiket.ticket_number;
                    
                    const statusEl = document.getElementById('modalStatus');
                    statusEl.textContent = tiket.status;
                    statusEl.className = `badge badge-status ${tiket.status === 'CLOSED' ? 'status-closed' : (tiket.status === 'REOPEN' ? 'status-reopen' : 'status-open')}`;

                    document.getElementById('modalOpenDate').textContent = tiket.open_date || '-';
                    document.getElementById('modalCloseDate').textContent = tiket.close_date || '-';
                    
                    document.getElementById('modalKeterangan').innerHTML = `
                        <p><strong>Jenis Gangguan:</strong> ${tiket.issue_type}</p>
                        <p style="white-space: pre-wrap;">${tiket.description}</p>
                    `;
                    
                    const docContainer = document.getElementById('modalDokumentasi');
                    docContainer.innerHTML = '';
                    
                    const paths = tiket.documentation_path ? tiket.documentation_path.split(',') : [];
                    
                    if (paths.length === 0 || paths[0] === "") {
                         docContainer.innerHTML = '<p class="text-muted"><i class="fas fa-exclamation-triangle me-1"></i> Tidak ada dokumentasi foto tersedia.</p>';
                    } else {
                         paths.forEach(path => {
                            const trimmedPath = path.trim();
                            docContainer.innerHTML += `<div class="col-md-4 mb-3"><img src="${trimmedPath}" class="img-fluid rounded shadow-sm hover-scale" alt="Dokumentasi" onclick="window.open(this.src)"></div>`;
                        });
                    }
                });
            });
        }
    }
});