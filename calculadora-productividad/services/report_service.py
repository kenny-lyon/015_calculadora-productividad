from datetime import datetime

class ReportService:
    def generate_technical_report(self, units):
        report_data = {
            "fecha": datetime.now().strftime("%d/%m/%Y"),
            "unidades": [],
            "resumen": {
                "total_unidades": len(units),
                "total_horas": sum(u.total_hours for u in units),
                "total_cost": sum(u.total_cost for u in units),
                "productividad_promedio": sum(u.productivity_index for u in units) / len(units) if units else 0
            },
            "ranking": self._generate_ranking(units),
            "umbrales": {
                "eficiencia_alta": 0.8,
                "eficiencia_media": 0.6,
                "eficiencia_baja": 0.4
            }
        }
        
        for unit in units:
            unit_data = {
                "nombre": unit.name,
                "area": unit.area,
                "productividad": unit.productivity_index,
                "rating": unit.efficiency_rating,
                "horas": unit.total_hours,
                "costo": unit.total_cost,
                "productos": [
                    {
                        "nombre": p.name,
                        "tipo": p.type_product,
                        "cantidad": p.quantity,
                        "horas_invertidas": p.hours_invested,
                        "costo_unitario": p.unit_cost,
                        "productividad": p.productivity
                    }
                    for p in unit.products
                ]
            }
            report_data["unidades"].append(unit_data)
        
        return report_data
    
    def _generate_ranking(self, units):
        ranking = []
        for i, unit in enumerate(units, 1):
            ranking.append({
                "posicion": i,
                "unidad": unit.name,
                "area": unit.area,
                "productividad": unit.productivity_index,
                "rating": unit.efficiency_rating
            })
        return ranking