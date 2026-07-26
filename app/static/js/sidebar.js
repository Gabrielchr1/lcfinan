// app/static/js/sidebar.js
document.addEventListener('DOMContentLoaded', () => {
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('toggle-btn');
    
    // 1. Lógica de Encolher/Expandir o Sidebar
    if (toggleBtn && sidebar) {
        toggleBtn.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
            
            // Se encolher o menu, fecha todos os submenus abertos
            if (sidebar.classList.contains('collapsed')) {
                document.querySelectorAll('.submenu').forEach(sub => sub.classList.remove('open'));
                document.querySelectorAll('.has-submenu').forEach(link => link.classList.remove('open'));
            }
        });
    }

    // 2. Lógica de Abrir/Fechar Submenus
    const submenuToggles = document.querySelectorAll('.has-submenu');
    
    submenuToggles.forEach(toggle => {
        toggle.addEventListener('click', function(e) {
            // ISSO AQUI BLOQUEIA O COMPORTAMENTO DO href="#"
            e.preventDefault(); 

            // Se o sidebar estiver encolhido, ele expande antes de abrir o submenu
            if (sidebar.classList.contains('collapsed')) {
                sidebar.classList.remove('collapsed');
            }

            // Pega o submenu relacionado ao link clicado (o próximo elemento irmão <ul>)
            const submenu = this.nextElementSibling;
            
            // Alterna a classe 'open' no link (para girar a seta) e no submenu (para mostrar a lista)
            this.classList.toggle('open');
            if (submenu) {
                submenu.classList.toggle('open');
            }
        });
    });
});