from flask import Flask, jsonify, render_template, request
import pandas as pd
from pathlib import Path


app = Flask(__name__)
BASE_DIR = Path(__file__).resolve().parent
CSV_FILE = BASE_DIR / "colleges.csv"


def load_colleges():
    """Read the CSV and replace missing values with friendly defaults."""
    df = pd.read_csv(CSV_FILE)
    df = df.fillna("")

    # Keep the API field names easy to use in JavaScript.
    df = df.rename(
        columns={
            "College_Name": "name",
            "City": "city",
            "State": "state",
            "Type": "type",
            "NAAC_Grade": "naac_grade",
            "NIRF_Rank": "nirf_rank",
            "Courses": "courses",
            "Website": "website",
        }
    )

    for column in ["name", "city", "state", "type", "naac_grade", "courses", "website"]:
        if column not in df.columns:
            df[column] = ""

    if "nirf_rank" not in df.columns:
        df["nirf_rank"] = ""

    return df


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/colleges")
def get_colleges():
    df = load_colleges()

    search = request.args.get("search", "").strip().lower()
    state = request.args.get("state", "").strip().lower()
    city = request.args.get("city", "").strip().lower()
    course = request.args.get("course", "").strip().lower()
    college_type = request.args.get("type", "").strip().lower()

    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 9, type=int)
    page = max(page, 1)
    per_page = min(max(per_page, 1), 30)

    if search:
        df = df[df["name"].astype(str).str.lower().str.contains(search, na=False)]
    if state:
        df = df[df["state"].astype(str).str.lower() == state]
    if city:
        df = df[df["city"].astype(str).str.lower() == city]
    if course:
        df = df[df["courses"].astype(str).str.lower().str.contains(course, na=False)]
    if college_type:
        df = df[df["type"].astype(str).str.lower() == college_type]

    total = len(df)
    total_pages = max((total + per_page - 1) // per_page, 1)
    start = (page - 1) * per_page
    end = start + per_page

    colleges = df.iloc[start:end].to_dict(orient="records")

    return jsonify(
        {
            "colleges": colleges,
            "page": page,
            "per_page": per_page,
            "total": total,
            "total_pages": total_pages,
        }
    )


@app.route("/api/options")
def get_options():
    df = load_colleges()

    def clean_options(column):
        return sorted(value for value in df[column].dropna().astype(str).unique() if value.strip())

    courses = set()
    for course_list in df["courses"].dropna().astype(str):
        for course in course_list.split(","):
            if course.strip():
                courses.add(course.strip())

    return jsonify(
        {
            "states": clean_options("state"),
            "cities": clean_options("city"),
            "courses": sorted(courses),
            "types": clean_options("type"),
        }
    )


if __name__ == "__main__":
    app.run(debug=True, port=5001, use_reloader=False)
