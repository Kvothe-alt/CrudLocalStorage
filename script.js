const form = document.getElementById('crudForm');
const itemList = document.getElementById('itemList');
const itemsTableBody = document.querySelector('#itemsTable tbody');
const searchBar = document.getElementById('searchBar');
const exportPdfBtn = document.getElementById('exportPdfBtn');

function getItems() {
    return JSON.parse(localStorage.getItem('items')) || [];
}

function saveItems(items) {
    localStorage.setItem('items', JSON.stringify(items));
}

function renderItems(filter = '') {
    // Hide old list
    itemList.style.display = 'none';
    // Render table
    itemsTableBody.innerHTML = '';
    const items = getItems();
    const filteredItems = items.filter(item =>
        item.clientName.toLowerCase().includes(filter.toLowerCase()) ||
        item.productName.toLowerCase().includes(filter.toLowerCase())
    );
    filteredItems.forEach((item, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${item.clientName}</td>
            <td>${item.productName}</td>
            <td>$${item.price}</td>
            <td><img src="${item.imageUrl}" alt="Product Image" style="max-width:60px;"></td>
            <td>${item.description}</td>
            <td><button class="btn btn-danger btn-sm" onclick="deleteItem(${index})">Delete</button></td>
        `;
        itemsTableBody.appendChild(tr);
    });
}

if (searchBar) {
    searchBar.addEventListener('input', function() {
        renderItems(searchBar.value);
    });
}

form.addEventListener('submit', function(e) {
    e.preventDefault();
    const clientName = document.getElementById('clientName').value;
    const productName = document.getElementById('productName').value;
    const price = document.getElementById('price').value;
    const imageUrl = document.getElementById('imageUrl').value;
    const description = document.getElementById('description').value;

    const items = getItems();
    items.push({ clientName, productName, price, imageUrl, description });
    saveItems(items);
    renderItems(searchBar ? searchBar.value : '');
    form.reset();
});

window.deleteItem = function(index) {
    const items = getItems();
    items.splice(index, 1);
    saveItems(items);
    renderItems(searchBar ? searchBar.value : '');
};

if (exportPdfBtn) {
    exportPdfBtn.addEventListener('click', function() {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        const items = getItems();

        doc.setFontSize(16);
        doc.text('Products List', 10, 10);

        let y = 20;
        items.forEach((item, idx) => {
            doc.setFontSize(12);
            doc.text(`Client: ${item.clientName}`, 10, y);
            doc.text(`Product: ${item.productName}`, 10, y + 6);
            doc.text(`Price: $${item.price}`, 10, y + 12);
            doc.text(`Description: ${item.description}`, 10, y + 18);
            doc.text(`Image: ${item.imageUrl}`, 10, y + 24);
            y += 36;
            if (y > 270) {
                doc.addPage();
                y = 20;
            }
        });

        doc.save('products.pdf');
    });
}

renderItems();
