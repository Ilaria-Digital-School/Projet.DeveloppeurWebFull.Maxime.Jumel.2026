(function () {
                const PER_PAGE = 3;
                const cards = document.querySelectorAll('.article-card');
                const pagination = document.getElementById('articles-pagination');
                const total = cards.length;
                const totalPages = Math.ceil(total / PER_PAGE);
                let currentPage = 1;

                function showPage(page) {
                  currentPage = page;
                  const start = (page - 1) * PER_PAGE;
                  const end = start + PER_PAGE;
                  cards.forEach((card, i) => {
                    card.style.display = (i >= start && i < end) ? '' : 'none';
                  });
                  renderPagination();
                }

                function renderPagination() {
                  pagination.innerHTML = '';

                  const prev = document.createElement('li');
                  prev.className = 'page-item' + (currentPage === 1 ? ' disabled' : '');
                  prev.innerHTML = '<a class="page-link" href="#articles-grid" aria-label="Précédent">&laquo;</a>';
                  prev.querySelector('a').addEventListener('click', (e) => {
                    e.preventDefault();
                    if (currentPage > 1) showPage(currentPage - 1);
                  });
                  pagination.appendChild(prev);

                  for (let i = 1; i <= totalPages; i++) {
                    const li = document.createElement('li');
                    li.className = 'page-item' + (i === currentPage ? ' active' : '');
                    li.innerHTML = `<a class="page-link" href="#articles-grid">${i}</a>`;
                    li.querySelector('a').addEventListener('click', (e) => {
                      e.preventDefault();
                      showPage(i);
                    });
                    pagination.appendChild(li);
                  }

                  const next = document.createElement('li');
                  next.className = 'page-item' + (currentPage === totalPages ? ' disabled' : '');
                  next.innerHTML = '<a class="page-link" href="#articles-grid" aria-label="Suivant">&raquo;</a>';
                  next.querySelector('a').addEventListener('click', (e) => {
                    e.preventDefault();
                    if (currentPage < totalPages) showPage(currentPage + 1);
                  });
                  pagination.appendChild(next);
                }

                showPage(1);
              })();