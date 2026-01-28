/**
 * PLEXFLIX - Toast Notification System
 * Handles temporary popup messages (micro-interactions).
 */

let toastContainer = null;

function ensureContainer() {
    if (!toastContainer) {
        toastContainer = document.querySelector('.toast-container');
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.className = 'toast-container';
            document.body.appendChild(toastContainer);
        }
    }
    return toastContainer;
}

export function showToast(message, type = 'success') {
    const container = ensureContainer();

    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    let icon = 'ph-check-circle';
    if (type === 'error') icon = 'ph-warning-circle';
    if (type === 'info') icon = 'ph-info';

    toast.innerHTML = `
        <i class="ph ${icon} toast-icon"></i>
        <span>${message}</span>
    `;

    // Add to container
    container.appendChild(toast);

    // Remove after 3 seconds
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(20px)';
        toast.addEventListener('transitionend', () => {
            toast.remove();
        });
    }, 3000);
}
