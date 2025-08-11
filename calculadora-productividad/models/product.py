class Product:
    def __init__(self, name, type_product, unit_measure):
        self.name = name
        self.type_product = type_product  # servicio, informe, obra
        self.unit_measure = unit_measure
        self.quantity = 0
        self.hours_invested = 0
        self.unit_cost = 0
        self.productivity = 0