import google.generativeai as genai
from config import Config

class AIService:
    """Service for AI-powered insights using Google Gemini"""

    def __init__(self):
        if Config.GEMINI_API_KEY:
            genai.configure(api_key=Config.GEMINI_API_KEY)
            self.model = genai.GenerativeModel('gemini-2.5-flash')
        else:
            self.model = None

    def get_insights(self, module_type, business_data):
        """Generate module-specific insights"""
        if not self.model:
            return {
                'error': 'AI service not configured',
                'message': 'Please set GEMINI_API_KEY in environment variables'
            }

        prompts = {
            'dairy': self._dairy_prompt,
            'retail': self._retail_prompt,
            'mama_mboga': self._mboga_prompt,
            'salon': self._salon_prompt
        }

        prompt_func = prompts.get(module_type)
        if not prompt_func:
            return {'error': 'Invalid module type'}

        try:
            prompt = prompt_func(business_data)
            response = self.model.generate_content(prompt)
            return {
                'insights': response.text,
                'module': module_type
            }
        except Exception as e:
            return {
                'error': 'Failed to generate insights',
                'message': str(e)
            }

    def _dairy_prompt(self, data):
        """Generate dairy farming insights prompt"""
        return f"""
        Analyze this dairy farm data from a Kenyan context:
        - Daily Production: {data.get('production', 0)} liters
        - Number of Cows: {data.get('cows', 0)}
        - Cost per liter: KES {data.get('cost_per_liter', 0)}
        - Selling price: KES {data.get('price_per_liter', 0)}
        - Total Revenue: KES {data.get('revenue', 0)}
        - Total Expenses: KES {data.get('expenses', 0)}

        Provide:
        1. Production efficiency assessment
        2. Cost optimization suggestions
        3. Feeding recommendations
        4. Revenue improvement tips
        5. Specific actionable advice for Kenyan dairy farmers

        Keep the response concise (max 200 words) and practical.
        """

    def _retail_prompt(self, data):
        """Generate retail shop insights prompt"""
        return f"""
        Analyze this retail shop (duka) data from a Kenyan context:
        - Daily Sales: KES {data.get('daily_sales', 0)}
        - Inventory Value: KES {data.get('inventory_value', 0)}
        - Credit Outstanding: KES {data.get('credit_outstanding', 0)}
        - Top Products: {', '.join(data.get('top_products', []))}
        - Number of Transactions: {data.get('transactions', 0)}

        Provide:
        1. Stock management advice
        2. Credit risk analysis
        3. Product mix recommendations
        4. Profit margin improvements
        5. Specific tips for Kenyan retail shops

        Keep the response concise (max 200 words) and actionable.
        """

    def _mboga_prompt(self, data):
        """Generate mama mboga insights prompt"""
        return f"""
        Analyze mama mboga (vegetable vendor) data from a Kenyan market context:
        - Daily Revenue: KES {data.get('daily_revenue', 0)}
        - Daily Spending: KES {data.get('total_spent', 0)}
        - Profit Margin: {data.get('profit_margin', 0):.1f}%
        - Wastage Rate: {data.get('wastage_percentage', 0):.1f}%
        - Top Items: {', '.join(data.get('top_items', []))}

        Provide:
        1. Wastage reduction strategies
        2. Optimal buying quantities
        3. Pricing recommendations
        4. Product selection advice for Kenyan markets
        5. Weather and seasonal considerations

        Keep the response concise (max 200 words) and practical for daily operations.
        """

    def _salon_prompt(self, data):
        """Generate salon/barbershop insights prompt"""
        return f"""
        Analyze salon/barbershop data from a Kenyan context:
        - Daily Revenue: KES {data.get('daily_revenue', 0)}
        - Total Services: {data.get('services_count', 0)}
        - Top Services: {', '.join(data.get('top_services', []))}
        - Staff Count: {data.get('staff_count', 0)}
        - Appointment Completion Rate: {data.get('completion_rate', 0):.1f}%

        Provide:
        1. Service optimization advice
        2. Pricing strategy recommendations
        3. Staff performance tips
        4. Customer retention ideas for Kenyan salons
        5. Appointment management suggestions

        Keep the response concise (max 200 words) and actionable.
        """

# Create singleton instance
ai_service = AIService()
