class CalculationService:
    def __init__(self):
        # Umbrales de eficiencia (valores ficticios)
        self.efficiency_thresholds = {
            "Alta": 0.8,
            "Media": 0.6,
            "Baja": 0.4
        }
    
    def calculate_productivity(self, product):
        if product.hours_invested == 0:
            return 0
        return product.quantity / product.hours_invested
    
    def calculate_unit_cost(self, product, hourly_rate):
        if product.quantity == 0:
            return 0
        return (product.hours_invested * hourly_rate) / product.quantity
    
    def calculate_unit_metrics(self, unit, hourly_rate=50):
        total_quantity = 0
        total_hours = 0
        total_cost = 0
        
        for product in unit.products:
            # Calcular productividad por producto
            product.productivity = self.calculate_productivity(product)
            product.unit_cost = self.calculate_unit_cost(product, hourly_rate)
            
            total_quantity += product.quantity
            total_hours += product.hours_invested
            total_cost += product.hours_invested * hourly_rate
        
        # Calcular métricas de la unidad
        unit.total_hours = total_hours
        unit.total_cost = total_cost
        
        if total_hours > 0:
            unit.productivity_index = total_quantity / total_hours
        else:
            unit.productivity_index = 0
        
        # Calcular rating de eficiencia
        unit.efficiency_rating = self.get_efficiency_rating(unit.productivity_index)
    
    def get_efficiency_rating(self, productivity_index):
        if productivity_index >= self.efficiency_thresholds["Alta"]:
            return "Alta"
        elif productivity_index >= self.efficiency_thresholds["Media"]:
            return "Media"
        else:
            return "Baja"
    
    def rank_units_by_productivity(self, units):
        return sorted(units, key=lambda u: u.productivity_index, reverse=True)