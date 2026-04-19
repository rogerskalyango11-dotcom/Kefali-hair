document.addEventListener('DOMContentLoaded', async () => {
    let checkInterval = setInterval(() => {
        if (window.supabaseClient) {
            clearInterval(checkInterval);
            initAdmin();
        }
    }, 100);
});

function initAdmin() {
    // Auth Listener
    window.supabaseClient.auth.onAuthStateChange((event, session) => {
        if (session) {
            document.getElementById('login-form').style.display = 'none';
            document.getElementById('admin-panel').style.display = 'block';
            loadAllData();
        } else {
            document.getElementById('login-form').style.display = 'block';
            document.getElementById('admin-panel').style.display = 'none';
        }
    });

    // Form Handlers
    document.getElementById('product-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        saveProduct();
    });

    document.getElementById('video-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        saveVideo();
    });
}

// Authentication
async function handleLogin() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const errorEl = document.getElementById('login-error');

    if (typeof supabaseClient === 'undefined') {
        alert("System is still loading. Please wait a moment.");
        return;
    }

    const { error } = await window.supabaseClient.auth.signInWithPassword({ email, password });
    if (error) {
        errorEl.textContent = error.message;
        errorEl.style.display = 'block';
    } else {
        errorEl.style.display = 'none';
    }
}

async function handleLogout() {
    await window.supabaseClient.auth.signOut();
}

// UI Management
function openAddModal() {
    document.getElementById('edit-id').value = '';
    document.getElementById('product-form').reset();
    document.getElementById('modal-title').textContent = 'Add New Product';
    document.getElementById('product-modal').style.display = 'block';
}

function closeModal() {
    document.getElementById('product-modal').style.display = 'none';
}

function openVideoModal() {
    document.getElementById('video-form').reset();
    document.getElementById('video-modal').style.display = 'block';
}

function closeVideoModal() {
    document.getElementById('video-modal').style.display = 'none';
}

async function loadAllData() {
    loadProducts();
    loadVideos();
}

// --- PRODUCT CRUD ---

async function loadProducts() {
    const products = await fetchProducts();
    const tbody = document.getElementById('product-list-body');
    tbody.innerHTML = '';

    products.forEach(p => {
        const tr = `
            <tr>
                <td><img src="${p.images[0]}" class="product-thumb"></td>
                <td>${p.name}</td>
                <td>${p.category}</td>
                <td>UGX ${p.price.toLocaleString()}</td>
                <td class="action-btns">
                    <button class="btn btn-outline btn-sm" onclick="editProduct('${p.id}')">Edit</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteProduct('${p.id}')">Delete</button>
                </td>
            </tr>
        `;
        tbody.insertAdjacentHTML('beforeend', tr);
    });
}

async function saveProduct() {
    const id = document.getElementById('edit-id').value;
    const productData = {
        name: document.getElementById('prod-name').value,
        price: parseInt(document.getElementById('prod-price').value),
        category: document.getElementById('prod-category').value,
        texture: document.getElementById('prod-texture').value,
        length: document.getElementById('prod-length').value,
        origin: document.getElementById('prod-origin').value,
        description: document.getElementById('prod-desc').value
    };

    const imageFile = document.getElementById('prod-image-file').files[0];
    const statusEl = document.getElementById('upload-status');

    try {
        if (imageFile) {
            statusEl.textContent = "Uploading image...";
            const fileName = `${Date.now()}_${imageFile.name}`;
            const { data, error } = await window.supabaseClient.storage
                .from('images')
                .upload(fileName, imageFile);
            
            if (error) throw error;
            
            // Get public URL
            const { data: urlData } = window.supabaseClient.storage.from('images').getPublicUrl(fileName);
            productData.images = [urlData.publicUrl];
        }

        if (id) {
            const { error } = await window.supabaseClient.from('products').update(productData).eq('id', id);
            if (error) throw error;
        } else {
            if (!productData.images) throw new Error("Image is required for new product.");
            const { error } = await window.supabaseClient.from('products').insert([productData]);
            if (error) throw error;
        }

        closeModal();
        loadProducts();
        alert("Product saved!");
    } catch (e) {
        alert(e.message);
    } finally {
        statusEl.textContent = "";
    }
}

async function editProduct(id) {
    const { data: p } = await window.supabaseClient.from('products').select('*').eq('id', id).single();
    if (!p) return;

    document.getElementById('edit-id').value = p.id;
    document.getElementById('prod-name').value = p.name;
    document.getElementById('prod-price').value = p.price;
    document.getElementById('prod-category').value = p.category;
    document.getElementById('prod-texture').value = p.texture || '';
    document.getElementById('prod-length').value = p.length || '';
    document.getElementById('prod-origin').value = p.origin || '';
    document.getElementById('prod-desc').value = p.description || '';
    
    document.getElementById('modal-title').textContent = 'Edit Product';
    document.getElementById('product-modal').style.display = 'block';
}

async function deleteProduct(id) {
    if (confirm("Delete this product?")) {
        await window.supabaseClient.from('products').delete().eq('id', id);
        loadProducts();
    }
}

// --- VIDEO CRUD ---

async function loadVideos() {
    const videos = await fetchHomeVideos();
    const tbody = document.getElementById('video-list-body');
    tbody.innerHTML = '';

    if (!videos) return;

    videos.forEach(v => {
        const date = new Date(v.created_at).toLocaleDateString();
        const tr = `
            <tr>
                <td>${v.title}</td>
                <td>${date}</td>
                <td class="action-btns">
                    <button class="btn btn-danger btn-sm" onclick="deleteVideo('${v.id}', '${v.video_url}')">Delete</button>
                </td>
            </tr>
        `;
        tbody.insertAdjacentHTML('beforeend', tr);
    });
}

async function saveVideo() {
    const videoFile = document.getElementById('video-file').files[0];
    const videoData = {
        title: document.getElementById('video-title').value,
        description: document.getElementById('video-desc').value
    };
    const statusEl = document.getElementById('video-upload-status');

    try {
        if (!videoFile) throw new Error("Video file is required.");
        statusEl.textContent = "Uploading video (this may take a minute)...";

        const fileName = `${Date.now()}_${videoFile.name}`;
        const { error: uploadError } = await window.supabaseClient.storage
            .from('videos')
            .upload(fileName, videoFile);
        
        if (uploadError) throw uploadError;

        const { data: urlData } = window.supabaseClient.storage.from('videos').getPublicUrl(fileName);
        videoData.video_url = urlData.publicUrl;

        const { error: dbError } = await window.supabaseClient.from('videos').insert([videoData]);
        if (dbError) throw dbError;

        closeVideoModal();
        loadVideos();
        alert("Video uploaded and published!");
    } catch (e) {
        alert(e.message);
    } finally {
        statusEl.textContent = "";
    }
}

async function deleteVideo(id, url) {
    if (confirm("Delete this video advert?")) {
        try {
            await window.supabaseClient.from('videos').delete().eq('id', id);
            // Optional: delete from storage too if you have the file path
            loadVideos();
        } catch (e) {
            alert(e.message);
        }
    }
}
