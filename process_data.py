import csv
import json
import os

csv_file = '../Global YouTube Statistics.csv'
json_file = 'src/data.json'

def process_csv():
    data = []
    with open(csv_file, mode='r', encoding='utf-8', errors='ignore') as f:
        reader = csv.DictReader(f)
        for row in reader:
            data.append(row)
    
    # Process metrics
    # 1. Top 10 by Subscribers
    top_subscribers = sorted(data, key=lambda x: int(x['subscribers']) if x['subscribers'].isdigit() else 0, reverse=True)[:10]
    top_subscribers_minimal = [{
        'name': r['Youtuber'],
        'subscribers': int(r['subscribers']) if r['subscribers'].isdigit() else 0,
        'category': r['category'],
        'views': int(r['video views']) if r['video views'].isdigit() else 0
    } for r in top_subscribers]

    # 2. Category Distribution (Total Views)
    category_views = {}
    for r in data:
        cat = r['category']
        if cat == 'nan' or not cat: cat = 'Other'
        views = int(r['video views']) if r['video views'].isdigit() else 0
        category_views[cat] = category_views.get(cat, 0) + views
    
    sorted_categories = sorted(category_views.items(), key=lambda x: x[1], reverse=True)[:6]
    category_data = [{'name': k, 'views': v} for k, v in sorted_categories]

    # 3. Country Distribution (Total Subscribers)
    country_subscribers = {}
    for r in data:
        country = r['Country']
        if country == 'nan' or not country: country = 'Other'
        subs = int(r['subscribers']) if r['subscribers'].isdigit() else 0
        country_subscribers[country] = country_subscribers.get(country, 0) + subs
    
    sorted_countries = sorted(country_subscribers.items(), key=lambda x: x[1], reverse=True)[:6]
    country_data = [{'name': k, 'subscribers': v} for k, v in sorted_countries]

    # 4. Global Stats (Totals)
    total_views = sum(int(r['video views']) if r['video views'].isdigit() else 0 for r in data)
    total_subs = sum(int(r['subscribers']) if r['subscribers'].isdigit() else 0 for r in data)
    
    output = {
        'topSubscribers': top_subscribers_minimal,
        'categoryDistribution': category_data,
        'countryDistribution': country_data,
        'overview': {
            'totalChannels': len(data),
            'totalViews': total_views,
            'totalSubscribers': total_subs,
            'avgUploads': sum(int(r['uploads']) if r['uploads'].isdigit() else 0 for r in data) // len(data) if data else 0
        }
    }

    os.makedirs(os.path.dirname(json_file), exist_ok=True)
    with open(json_file, 'w') as f:
        json.dump(output, f, indent=2)

if __name__ == '__main__':
    process_csv()
    print("Data processed successfully!")
