// Debug script - Paste vào Console của browser
// Kiểm tra JWT token và role

const token = localStorage.getItem('accessToken');
const user = JSON.parse(localStorage.getItem('user') || '{}');

console.log('=== JWT Token Debug ===');
console.log('Token exists:', !!token);
console.log('User info:', user);
console.log('User role:', user.vaiTro);

if (token) {
    // Decode JWT (phần giữa của token)
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        console.log('JWT Payload:', payload);
        console.log('JWT Role claim:', payload.role);
        console.log('JWT Subject:', payload.sub);
    } catch (e) {
        console.error('Cannot decode token:', e);
    }
}

// Test API call
fetch('/api/admin/appointments?page=0&size=10', {
    headers: {
        'Authorization': `Bearer ${token}`
    }
})
.then(r => {
    console.log('API Response status:', r.status);
    if (r.status === 403) {
        console.error('❌ 403 Forbidden - Role không đủ quyền');
    } else if (r.status === 401) {
        console.error('❌ 401 Unauthorized - Token không hợp lệ');
    } else if (r.ok) {
        console.log('✅ API call successful');
    }
    return r.json();
})
.then(data => console.log('API Data:', data))
.catch(e => console.error('API Error:', e));
