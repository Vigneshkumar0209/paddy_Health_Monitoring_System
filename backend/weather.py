import requests

def get_historical_weather(lat, lon, start_date, end_date):
    """
    Fetches daily weather: Rain, Temp, Wind, and Humidity.
    Returns a dict mapping 'YYYY-MM-DD' to weather metrics.
    """
    weather_url = (
        f"https://archive-api.open-meteo.com/v1/archive?"
        f"latitude={lat}&longitude={lon}&start_date={start_date}&end_date={end_date}"
        f"&daily=precipitation_sum,temperature_2m_max,wind_speed_10m_max,relative_humidity_2m_max&timezone=auto"
    )
    
    try:
        res = requests.get(weather_url, timeout=10)
        res.raise_for_status() 
        data = res.json()
        
        weather_dates = data['daily']['time']
        rain_data = data['daily']['precipitation_sum']
        temp_data = data['daily']['temperature_2m_max']
        wind_data = data['daily']['wind_speed_10m_max']
        hum_data = data['daily']['relative_humidity_2m_max']
        
        weather_dict = {}
        for date, rain, temp, wind, hum in zip(weather_dates, rain_data, temp_data, wind_data, hum_data):
            weather_dict[date] = {
                "rain": rain if rain is not None else 0.0,
                "temp": temp if temp is not None else 0.0,
                "wind": wind if wind is not None else 0.0,
                "hum": hum if hum is not None else 0.0
            }
            
        return weather_dict
        
    except Exception as e:
        print(f"❌ Weather API module failed: {e}")
        return {}