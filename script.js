const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('.site-nav');
const orderForm = document.getElementById('orderForm');
const orderStatus = document.getElementById('orderStatus');
const cartItemsEl = document.getElementById('cartItems');
const cartTotalEl = document.getElementById('cartTotal');
const cartSummaryField = document.getElementById('cartSummary');
const addToCartButtons = document.querySelectorAll('.add-to-cart');
const productCards = document.querySelectorAll('.product-card');
const orderPreviewModal = document.getElementById('orderPreviewModal');
const orderPreviewContent = document.getElementById('orderPreviewContent');
const confirmOrderButton = document.getElementById('confirmOrderButton');
const cancelOrderButton = document.getElementById('cancelOrderButton');

const cart = [];

const formatCurrency = (value) => value.toFixed(2);

const renderCart = () => {
  if (!cartItemsEl || !cartTotalEl) return;

  cartItemsEl.innerHTML = '';

  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<tr class="cart-empty-row"><td colspan="4">Your cart is empty. Add a cheesecake from the shop above.</td></tr>';
    cartTotalEl.textContent = '0.00';
    updateCartSummary();
    return;
  }

  let total = 0;

  cart.forEach((item, index) => {
    const row = document.createElement('tr');

    const productCell = document.createElement('td');
    productCell.textContent = item.name;

    const quantityCell = document.createElement('td');
    const controls = document.createElement('div');
    controls.className = 'quantity-controls';

    const minus = document.createElement('button');
    minus.type = 'button';
    minus.textContent = '-';
    minus.dataset.index = index;
    minus.dataset.action = 'decrease';

    const quantityLabel = document.createElement('span');
    quantityLabel.textContent = item.quantity;

    const plus = document.createElement('button');
    plus.type = 'button';
    plus.textContent = '+';
    plus.dataset.index = index;
    plus.dataset.action = 'increase';

    controls.append(minus, quantityLabel, plus);
    quantityCell.appendChild(controls);

    const priceCell = document.createElement('td');
    const lineTotal = item.quantity * item.price;
    priceCell.textContent = `$${formatCurrency(lineTotal)}`;
    total += lineTotal;

    const removeCell = document.createElement('td');
    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = 'cart-remove';
    removeButton.textContent = 'Remove';
    removeButton.dataset.index = index;
    removeCell.appendChild(removeButton);

    row.append(productCell, quantityCell, priceCell, removeCell);
    cartItemsEl.appendChild(row);
  });

  cartTotalEl.textContent = formatCurrency(total);
  updateCartSummary();
  updateProductCards();
};

const updateCartSummary = () => {
  if (!cartSummaryField) return;

  if (cart.length === 0) {
    cartSummaryField.value = 'Cart is empty.';
    return;
  }

  const summaryLines = cart.map((item) => `${item.quantity} x ${item.name} ($${formatCurrency(item.price)})`);
  const total = cart.reduce((sum, item) => sum + item.quantity * item.price, 0);
  cartSummaryField.value = `${summaryLines.join('; ')} | Total: $${formatCurrency(total)}`;
};

const renderOrderPreview = () => {
  if (!orderPreviewContent || !orderForm) return;

  const name = orderForm.querySelector('input[name="name"]').value || 'N/A';
  const email = orderForm.querySelector('input[name="email"]').value || 'N/A';
  const phone = orderForm.querySelector('input[name="phone"]').value || 'N/A';
  const notes = orderForm.querySelector('textarea[name="message"]').value || 'None';
  const total = cart.reduce((sum, item) => sum + item.quantity * item.price, 0);

  const itemsHtml = cart
    .map((item) => `<li>${item.quantity} × ${item.name} — $${formatCurrency(item.quantity * item.price)}</li>`)
    .join('');

  orderPreviewContent.innerHTML = `
    <div class="preview-summary">
      <p><strong>Name:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Contact:</strong> ${phone}</p>
      <p><strong>Notes:</strong> ${notes}</p>
    </div>
    <div>
      <strong>Order items</strong>
      <ul>${itemsHtml}</ul>
    </div>
    <div class="preview-summary">
      <p><strong>Total:</strong> $${formatCurrency(total)}</p>
    </div>
  `;
};

const showOrderPreview = () => {
  if (!orderPreviewModal) return;
  renderOrderPreview();
  orderPreviewModal.classList.add('open');
  orderPreviewModal.setAttribute('aria-hidden', 'false');
};

const hideOrderPreview = () => {
  if (!orderPreviewModal) return;
  orderPreviewModal.classList.remove('open');
  orderPreviewModal.setAttribute('aria-hidden', 'true');
};

const addItemToCart = (name, price) => {
  const existing = cart.find((item) => item.name === name);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ name, price, quantity: 1 });
  }
  renderCart();
  updateProductCards();
};

const updateItemQuantity = (index, delta) => {
  const item = cart[index];
  if (!item) return;

  item.quantity += delta;
  if (item.quantity < 1) {
    cart.splice(index, 1);
  }
  renderCart();
};

const removeItemFromCart = (index) => {
  cart.splice(index, 1);
  renderCart();
  updateProductCards();
};

const updateProductCards = () => {
  productCards.forEach((card) => {
    const name = card.dataset.name;
    const badge = card.querySelector('.item-quantity-badge');
    const cardQty = card.querySelector('.card-qty');
    const item = cart.find((entry) => entry.name === name);
    if (badge) {
      badge.textContent = item ? item.quantity : '0';
    }
    if (cardQty) {
      cardQty.textContent = item ? item.quantity : '0';
    }
  });
};

if (menuToggle && siteNav) {
  menuToggle.addEventListener('click', () => {
    siteNav.classList.toggle('show');
  });
}

addToCartButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const card = button.closest('.product-card');
    if (!card) return;
    const name = card.dataset.name;
    const price = Number(card.dataset.price);
    addItemToCart(name, price);
  });
});

// per-card quantity buttons (increase/decrease) next to Add to Cart
productCards.forEach((card) => {
  const name = card.dataset.name;
  const price = Number(card.dataset.price);
  const inc = card.querySelector('.qty-btn.increase');
  const dec = card.querySelector('.qty-btn.decrease');

  if (inc) {
    inc.addEventListener('click', () => {
      addItemToCart(name, price);
    });
  }

  if (dec) {
    dec.addEventListener('click', () => {
      const idx = cart.findIndex((it) => it.name === name);
      if (idx >= 0) updateItemQuantity(idx, -1);
    });
  }
});

if (cartItemsEl) {
  cartItemsEl.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const index = Number(target.dataset.index);
    const action = target.dataset.action;

    if (action === 'increase') {
      updateItemQuantity(index, 1);
    }
    if (action === 'decrease') {
      updateItemQuantity(index, -1);
    }
    if (target.classList.contains('cart-remove')) {
      removeItemFromCart(index);
    }
  });
}

if (orderForm) {
  orderForm.addEventListener('submit', (event) => {
    if (cart.length === 0) {
      event.preventDefault();
      if (orderStatus) {
        orderStatus.textContent = 'Please add at least one cheesecake to your cart before ordering.';
      }
      return;
    }

    event.preventDefault();
    updateCartSummary();
    showOrderPreview();
  });
}

if (confirmOrderButton) {
  confirmOrderButton.addEventListener('click', async () => {
    if (!orderForm) return;
    hideOrderPreview();

    const submitButton = orderForm.querySelector('button[type="submit"]');
    const formData = new FormData(orderForm);

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = 'Placing order...';
    }

    if (orderStatus) {
      orderStatus.textContent = 'Sending your order to paulanthony12345678@gmail.com...';
    }

    try {
      const response = await fetch(orderForm.action, {
        method: 'POST',
        body: formData,
        headers: {
          Accept: 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await response.json();
      if (data.success === 'true' || response.ok) {
        if (orderStatus) {
          orderStatus.textContent = 'Order sent! Check your email for confirmation.';
        }
        orderForm.reset();
        cart.length = 0;
        renderCart();
        updateProductCards();
      } else {
        throw new Error('Failed to send order');
      }
    } catch (error) {
      if (orderStatus) {
        orderStatus.textContent = 'Could not send your order right now. Please try again later.';
      }
      console.error('Order submission error:', error);
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = 'Place Order';
      }
    }
  });
}

if (cancelOrderButton) {
  cancelOrderButton.addEventListener('click', () => {
    hideOrderPreview();
  });
}

if (orderPreviewModal) {
  const backdrop = orderPreviewModal.querySelector('.modal-backdrop');
  if (backdrop) {
    backdrop.addEventListener('click', hideOrderPreview);
  }
}

renderCart();
