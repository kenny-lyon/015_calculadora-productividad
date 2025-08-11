from flask import Flask, render_template, request, jsonify
from models.unit import Unit
from models.product import Product
from services.calculation_service import CalculationService
from services.report_service import ReportService

app = Flask(__name__)
calculation_service = CalculationService()
report_service = ReportService()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/calculate-productivity', methods=['POST'])
def calculate_productivity():
    data = request.json
    
    # Crear unidades a partir de los datos
    units = []
    for unit_data in data['units']:
        unit = Unit(unit_data['name'], unit_data['area'])
        
        # Agregar productos
        for product_data in unit_data['products']:
            product = Product(
                product_data['name'],
                product_data['type_product'],
                product_data['unit_measure']
            )
            product.quantity = product_data['quantity']
            product.hours_invested = product_data['hours_invested']
            unit.products.append(product)
        
        # Calcular métricas de la unidad
        calculation_service.calculate_unit_metrics(unit)
        units.append(unit)
    
    # Generar ranking
    ranked_units = calculation_service.rank_units_by_productivity(units)
    
    # Generar informe técnico
    report_data = report_service.generate_technical_report(ranked_units)
    
    return jsonify(report_data)

if __name__ == '__main__':
    app.run(debug=True)