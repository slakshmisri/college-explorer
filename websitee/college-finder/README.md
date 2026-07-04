# College Finder

A beginner-friendly College Finder web application built with HTML, CSS, JavaScript, Python Flask, and pandas.

## Features

- Search colleges by name
- Filter by state, city, course, and government/private type
- Responsive college cards
- NAAC grade, NIRF rank, courses, and official website links
- Dark mode toggle
- Favorites saved with Local Storage
- Loading animation
- Paginated Flask JSON API
- No external database

## Project Structure

```text
college-finder/
├── app.py
├── colleges.csv
├── templates/
│   └── index.html
├── static/
│   ├── style.css
│   └── script.js
├── requirements.txt
└── README.md
```

## Setup

1. Create and activate a virtual environment.

```bash
python -m venv venv
venv\Scripts\activate
```

2. Install dependencies.

```bash
pip install -r requirements.txt
```

3. Run the Flask app.

```bash
python app.py
```

4. Open the app in your browser.

```text
http://127.0.0.1:5001
```

## API

The main API endpoint is:

```text
/api/colleges
```

Supported query parameters:

- `search`
- `state`
- `city`
- `course`
- `type`
- `page`
- `per_page`

Example:

```text
/api/colleges?state=Maharashtra&type=Government&page=1&per_page=9
```
