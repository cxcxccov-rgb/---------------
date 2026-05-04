document.addEventListener('DOMContentLoaded', () => {
   
    const showToast = (message) => {
        let container = document.querySelector('.toast-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'toast-container';
            document.body.appendChild(container);
        }
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `<span>⚡</span> <span>${message}</span>`;
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('fade-out');
            setTimeout(() => toast.remove(), 500);
        }, 3000);
    };

   
    const checkAuth = () => {
        if (!sessionStorage.getItem('currentUser')) {
            showToast('⚠️ يرجى تسجيل الدخول أولاً لإتمام عملية الشراء');
            setTimeout(() => window.location.href = 'login.html', 2000);
            return false;
        }
        return true;
    };

    
    const modal = document.getElementById('product-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalDesc = document.getElementById('modal-desc');
    const modalImg = document.getElementById('modal-img');
    const closeModal = document.querySelector('.close-modal');

    if (closeModal) {
        closeModal.addEventListener('click', () => modal.classList.remove('active'));
    }

    const showProductDetails = (name, desc, imgSrc) => {
        if (modal) {
            modalTitle.textContent = name;
            modalDesc.textContent = desc;
            if (modalImg) modalImg.src = imgSrc;
            modal.classList.add('active');
        }
    };

    
    const updateCartCount = () => {
        const cart = JSON.parse(localStorage.getItem('techCart') || '[]');
        const countDisplay = document.getElementById('cart-count');
        if (countDisplay) countDisplay.textContent = cart.length;
    };

    const renderCart = () => {
        const cartTableBody = document.getElementById('cart-table-body');
        const cartWrapper = document.querySelector('.forms-wrapper');
        const cart = JSON.parse(localStorage.getItem('techCart') || '[]');

        if (cartTableBody) {
            if (cart.length === 0) {
                if (cartWrapper) {
                    cartWrapper.innerHTML = `
                        <div class="empty-cart-msg">
                            <h3>🛒 سلتك فارغة حالياً</h3>
                            <p>يبدو أنك لم تختر أي منتجات تقنية بعد. استكشف أقوى العروض الآن!</p>
                            <a href="index.html" class="btn btn-primary">اذهب للتسوق</a>
                        </div>
                    `;
                }
                return;
            }

            cartTableBody.innerHTML = '';
            let total = 0;
            cart.forEach((item, index) => {
                const itemTotal = parseInt(item.price.replace(/\D/g, ''));
                total += itemTotal;
                cartTableBody.innerHTML += `
                    <tr>
                        <td>${item.name}</td>
                        <td>${item.price}</td>
                        <td>1</td>
                        <td><button class="remove-btn" onclick="removeFromCart(${index})">حذف</button></td>
                    </tr>
                `;
            });
            
            const totalDisplay = document.getElementById('final-total-display');
            if (totalDisplay) totalDisplay.textContent = total.toLocaleString() + ' ج.م';
        }
    };

    window.removeFromCart = (index) => {
        const cart = JSON.parse(localStorage.getItem('techCart') || '[]');
        cart.splice(index, 1);
        localStorage.setItem('techCart', JSON.stringify(cart));
        renderCart();
        updateCartCount();
        showToast('تم إزالة المنتج من السلة');
    };

    const addToCart = (product) => {
        if (!checkAuth()) return;
        const cart = JSON.parse(localStorage.getItem('techCart') || '[]');
        cart.push(product);
        localStorage.setItem('techCart', JSON.stringify(cart));
        updateCartCount();
        showToast(`تم إضافة ${product.name} بنجاح!`);
    };

    
    updateCartCount();
    renderCart();

    
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        const body = document.body;
        const savedTheme = localStorage.getItem('theme') || 'dark-theme';
        body.className = savedTheme;
        themeToggle.addEventListener('click', () => {
            body.classList.toggle('light-theme');
            const currentTheme = body.classList.contains('light-theme') ? 'light-theme' : 'dark-theme';
            localStorage.setItem('theme', currentTheme);
            showToast(currentTheme === 'light-theme' ? 'الوضع الفاتح' : 'الوضع الداكن');
        });
    }

    
    document.addEventListener('click', (e) => {
        const btn = e.target;
        
        if (btn.classList.contains('add-to-cart')) {
            const productItem = btn.closest('.product-item') || btn.closest('.modal-content');
            const name = productItem.querySelector('h3') ? productItem.querySelector('h3').textContent : modalTitle.textContent;
            const price = productItem.querySelector('.price') ? productItem.querySelector('.price').textContent : 'غير محدد';
            addToCart({ name, price });
        }

        if (btn.classList.contains('btn-buy')) {
            if (checkAuth()) {
                showToast('جاري تحويلك لإتمام الشراء...');
                setTimeout(() => window.location.href = 'cart.html', 1000);
            }
        }

       
        if (btn.classList.contains('btn-details')) {
            e.preventDefault();
            const product = btn.closest('.product-item');
            const productData = {
                name: product.querySelector('h3').textContent,
                price: product.querySelector('.price').textContent,
                img: product.querySelector('img').src,
                specs: product.dataset.specs || "مواصفات تقنية متقدمة لهذا المنتج متوفرة الآن بضمان الوكيل الرسمي."
            };
            sessionStorage.setItem('selectedProduct', JSON.stringify(productData));
            window.location.href = 'product-details.html';
        }

        
        if (btn.id === 'add-to-cart-detail') {
            const product = JSON.parse(sessionStorage.getItem('selectedProduct'));
            if (product) {
                addToCart({ name: product.name, price: product.price });
            }
        }

        if (btn.id === 'checkout-btn') {
            if (checkAuth()) {
                showToast('✨ تم استلام طلبك بنجاح! سيتم التواصل معك قريباً.');
                localStorage.setItem('techCart', '[]');
                setTimeout(() => window.location.href = 'index.html', 3000);
            }
        }
    });

    
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const user = document.getElementById('login-user').value;
            const pass = document.getElementById('login-pass').value;
            
            const registeredUsers = JSON.parse(localStorage.getItem('techUsers') || '[]');
            const foundUser = registeredUsers.find(u => u.name === user && u.pass === pass);
            
            if (foundUser) {
                sessionStorage.setItem('currentUser', user);
                showToast(`أهلاً بك مجدداً يا ${user}!`);
                setTimeout(() => window.location.href = 'index.html', 1000);
            } else {
                showToast('❌ خطأ: الحساب غير موجود أو كلمة المرور خاطئة. يرجى إنشاء حساب أولاً.');
            }
        });
    }

    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('reg-name').value;
            const email = document.getElementById('reg-email').value;
            const pass = document.getElementById('reg-pass').value;
            
            let registeredUsers = JSON.parse(localStorage.getItem('techUsers') || '[]');
            
           
            if (registeredUsers.some(u => u.name === name)) {
                showToast('⚠️ هذا الاسم مسجل بالفعل، اختر اسماً آخر.');
                return;
            }

            registeredUsers.push({ name, email, pass });
            localStorage.setItem('techUsers', JSON.stringify(registeredUsers));
            
            showToast(`✨ تم إنشاء حساب ${name} بنجاح! يمكنك الآن الدخول.`);
            setTimeout(() => window.location.href = 'login.html', 2000);
        });
    }

    
    const updateAuthUI = () => {
        const user = sessionStorage.getItem('currentUser');
        const loginBtn = document.querySelector('.btn-login');
        const headerActions = document.querySelector('.header-actions');
        
        if (user && headerActions) {
            if (loginBtn) loginBtn.style.display = 'none';
            
            // منع إضافة العنصر أكتر من مرة
            if (document.querySelector('.user-logged-in')) return;

            const userDisplay = document.createElement('div');
            userDisplay.className = 'user-logged-in';
            userDisplay.style.cssText = 'display:flex; align-items:center; gap:15px; font-weight:700; color:var(--accent-neon);';
            userDisplay.innerHTML = `
                <span>👋 أهلاً، ${user}</span>
                <button id="logout-btn" style="background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.1); color:#ff4d4d; padding:5px 12px; border-radius:20px; cursor:pointer; font-size:12px; transition:0.3s;">خروج</button>
            `;
            headerActions.appendChild(userDisplay);
            
            const logoutBtn = document.getElementById('logout-btn');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', () => {
                    sessionStorage.removeItem('currentUser');
                    showToast('تم تسجيل الخروج بنجاح');
                    setTimeout(() => location.reload(), 1000);
                });
            }
        }
    };

    // ✅ استدعاء الفانكشن عند تحميل كل صفحة
    updateAuthUI();

    // --- Global Audio Interaction Fix ---
    document.addEventListener('click', () => {
        const audio = document.getElementById('promo-audio');
        if (audio && audio.paused) {
            audio.play().catch(err => console.log("Audio play blocked by browser:", err));
        }
    }, { once: true }); // Only run on the first click
});
