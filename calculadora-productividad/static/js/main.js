document.addEventListener('DOMContentLoaded', function() {
    // Elementos del DOM
    const unitForm = document.getElementById('unit-form');
    const productForm = document.getElementById('product-form');
    const productsSection = document.getElementById('products-section');
    const resultsSection = document.getElementById('results-section');
    const unitsContainer = document.getElementById('units-container');
    const productsContainer = document.getElementById('products-container');
    const calculateProductivityBtn = document.getElementById('calculate-productivity');
    const backToUnitsBtn = document.getElementById('back-to-units');
    const generateReportBtn = document.getElementById('generate-report');
    const newAnalysisBtn = document.getElementById('new-analysis');
    
    // Datos actuales
    let units = [];
    let currentUnitIndex = -1;
    
    // Agregar unidad
    unitForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('unit-name').value;
        const area = document.getElementById('unit-area').value;
        
        const unit = {
            name: name,
            area: area,
            products: [],
            total_hours: 0,
            total_cost: 0,
            productivity_index: 0,
            efficiency_rating: ""
        };
        
        units.push(unit);
        currentUnitIndex = units.length - 1;
        
        addUnitToList(unit);
        
        // Mostrar sección de productos
        productsSection.style.display = 'block';
        productsContainer.innerHTML = '';
        
        // Limpiar formulario
        unitForm.reset();
        
        // Scroll a productos
        productsSection.scrollIntoView({ behavior: 'smooth' });
    });
    
    // Agregar unidad a la lista
    function addUnitToList(unit) {
        const unitDiv = document.createElement('div');
        unitDiv.className = 'unit-item';
        
        unitDiv.innerHTML = `
            <div class="unit-info">
                <h4>${unit.name}</h4>
                <p>Área: ${unit.area}</p>
                <p>Productos: ${unit.products.length}</p>
            </div>
            <div>
                <button class="btn-secondary" onclick="selectUnit(${units.length - 1})">Administrar</button>
                <button class="btn-secondary" onclick="removeUnit(${units.length - 1})">Eliminar</button>
            </div>
        `;
        
        unitsContainer.appendChild(unitDiv);
    }
    
    // Seleccionar unidad para administrar productos
    window.selectUnit = function(index) {
        currentUnitIndex = index;
        const unit = units[index];
        
        // Mostrar productos existentes
        productsContainer.innerHTML = '';
        unit.products.forEach(product => {
            addProductToList(product);
        });
        
        // Mostrar sección de productos
        productsSection.style.display = 'block';
        productsSection.scrollIntoView({ behavior: 'smooth' });
    };
    
    // Eliminar unidad
    window.removeUnit = function(index) {
        units.splice(index, 1);
        updateUnitsList();
    };
    
    // Actualizar lista de unidades
    function updateUnitsList() {
        unitsContainer.innerHTML = '';
        units.forEach(unit => {
            addUnitToList(unit);
        });
    }
    
    // Agregar producto
    productForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (currentUnitIndex === -1) {
            alert('Seleccione una unidad primero');
            return;
        }
        
        const name = document.getElementById('product-name').value;
        const type = document.getElementById('product-type').value;
        const unitMeasure = document.getElementById('unit-measure').value;
        const quantity = parseFloat(document.getElementById('quantity').value);
        const hoursInvested = parseFloat(document.getElementById('hours-invested').value);
        
        const product = {
            name: name,
            type_product: type,
            unit_measure: unitMeasure,
            quantity: quantity,
            hours_invested: hoursInvested,
            unit_cost: 0,
            productivity: 0
        };
        
        units[currentUnitIndex].products.push(product);
        addProductToList(product);
        
        // Limpiar formulario
        productForm.reset();
    });
    
    // Agregar producto a la lista
    function addProductToList(product) {
        const productDiv = document.createElement('div');
        productDiv.className = 'product-item';
        
        productDiv.innerHTML = `
            <div class="product-info">
                <h4>${product.name}</h4>
                <p>Tipo: ${product.type_product} | Unidad: ${product.unit_measure}</p>
                <p>Cantidad: ${product.quantity} | Horas: ${product.hours_invested}</p>
            </div>
            <button class="btn-secondary" onclick="removeProduct(${units[currentUnitIndex].products.length - 1})">Eliminar</button>
        `;
        
        productsContainer.appendChild(productDiv);
    }
    
    // Eliminar producto
    window.removeProduct = function(index) {
        units[currentUnitIndex].products.splice(index, 1);
        
        // Actualizar lista
        productsContainer.innerHTML = '';
        units[currentUnitIndex].products.forEach(product => {
            addProductToList(product);
        });
    };
    
    // Calcular productividad
    calculateProductivityBtn.addEventListener('click', async function() {
        if (units.length === 0) {
            alert('Debe registrar al menos una unidad');
            return;
        }
        
        try {
            const response = await fetch('/calculate-productivity', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ units: units })
            });
            
            const results = await response.json();
            displayResults(results);
            
            resultsSection.style.display = 'block';
            resultsSection.scrollIntoView({ behavior: 'smooth' });
            
        } catch (error) {
            alert('Error al calcular productividad');
        }
    });
    
    // Mostrar resultados
    function displayResults(results) {
        // Mostrar resumen general
        document.getElementById('total-units').textContent = results.resumen.total_unidades;
        document.getElementById('total-hours').textContent = results.resumen.total_horas.toFixed(1);
        document.getElementById('total-cost').textContent = `S/ ${results.resumen.total_cost.toFixed(2)}`;
        document.getElementById('avg-productivity').textContent = results.resumen.productividad_promedio.toFixed(2);
        
        // Mostrar distribución de eficiencia
        const efficiencyCounts = { "Alta": 0, "Media": 0, "Baja": 0 };
        results.unidades.forEach(unit => {
            efficiencyCounts[unit.rating]++;
        });
        
        document.getElementById('high-efficiency').textContent = efficiencyCounts.Alta;
        document.getElementById('medium-efficiency').textContent = efficiencyCounts.Media;
        document.getElementById('low-efficiency').textContent = efficiencyCounts.Baja;
        
        // Mostrar ranking
        const rankingContainer = document.getElementById('ranking-container');
        rankingContainer.innerHTML = '';
        
        results.ranking.forEach(item => {
            const rankingDiv = document.createElement('div');
            rankingDiv.className = 'ranking-item';
            
            const badgeClass = item.rating === 'Alta' ? 'alta' : 
                               item.rating === 'Media' ? 'media' : 'baja';
            
            rankingDiv.innerHTML = `
                <div class="ranking-position">${item.posicion}</div>
                <div class="ranking-info">
                    <h4>${item.unidad}</h4>
                    <p>Área: ${item.area}</p>
                    <p>Productividad: ${item.productividad.toFixed(2)}</p>
                </div>
                <div class="efficiency-badge ${badgeClass}">${item.rating}</div>
            `;
            
            rankingContainer.appendChild(rankingDiv);
        });
        
        // Mostrar detalles por unidad
        const detailsContainer = document.getElementById('units-details-container');
        detailsContainer.innerHTML = '';
        
        results.unidades.forEach(unit => {
            const unitDiv = document.createElement('div');
            unitDiv.className = 'unit-details';
            
            const badgeClass = unit.rating === 'Alta' ? 'alta' : 
                               unit.rating === 'Media' ? 'media' : 'baja';
            
            unitDiv.innerHTML = `
                <h4>${unit.nombre} - ${unit.area}
                    <span class="efficiency-badge ${badgeClass}">${unit.rating}</span>
                </h4>
                <p>Productividad: ${unit.productividad.toFixed(2)} | Horas: ${unit.horas} | Costo: S/ ${unit.costo.toFixed(2)}</p>
                <table class="products-table">
                    <thead>
                        <tr>
                            <th>Producto</th>
                            <th>Tipo</th>
                            <th>Cantidad</th>
                            <th>Horas</th>
                            <th>Costo Unitario</th>
                            <th>Productividad</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${unit.productos.map(product => `
                            <tr>
                                <td>${product.nombre}</td>
                                <td>${product.tipo}</td>
                                <td>${product.cantidad}</td>
                                <td>${product.horas_invertidas}</td>
                                <td>S/ ${product.costo_unitario.toFixed(2)}</td>
                                <td>${product.productividad.toFixed(2)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
            
            detailsContainer.appendChild(unitDiv);
        });
    }
    
    // Generar informe
    generateReportBtn.addEventListener('click', function() {
        // Crear y descargar informe
        const reportData = {
            fecha: new Date().toLocaleDateString(),
            unidades: units
        };
        
        const dataStr = JSON.stringify(reportData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'informe_productividad.json';
        link.click();
        URL.revokeObjectURL(url);
    });
    
    // Volver a unidades
    backToUnitsBtn.addEventListener('click', function() {
        productsSection.style.display = 'none';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    
    // Nuevo análisis
    newAnalysisBtn.addEventListener('click', function() {
        resetApp();
    });
    
    // Reiniciar aplicación
    function resetApp() {
        unitForm.reset();
        productForm.reset();
        productsSection.style.display = 'none';
        resultsSection.style.display = 'none';
        unitsContainer.innerHTML = '';
        productsContainer.innerHTML = '';
        units = [];
        currentUnitIndex = -1;
        
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
});