from flask import Flask, render_template,redirect,url_for,request
import requests
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
from sqlalchemy import Integer, String
import smtplib
from email.mime.text import MIMEText
from newsletter import send_daily_newsletter
from apscheduler.schedulers.background import BackgroundScheduler
import os
from dotenv import load_dotenv


load_dotenv()

app = Flask(__name__)
app.secret_key = "your_super_secret_key"

# database formation
class Base(DeclarativeBase):
    pass

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///users.db"

db = SQLAlchemy(model_class=Base)
db.init_app(app)


class User(db.Model):
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    email: Mapped[str] = mapped_column(String(100),unique=True)

with app.app_context():
    db.create_all()

# api keys 
NEWS_API_KEY = os.getenv("NEWS_API_KEY")
NEWSDATA_KEY = os.getenv("NEWSDATA_KEY")
EMAIL = os.getenv("EMAIL")
PASSWORD = os.getenv("PASSWORD")

# home page
@app.route("/")
def home():
    # Hero news → NewsData.io
    params1 = {
        "apikey": NEWSDATA_KEY,
        "country": "in",
        "language": "en"
    }
    r1 = requests.get("https://newsdata.io/api/1/news", params=params1)
    data1 = r1.json()
    articles = data1.get("results", [])[:5]

    #Latest news → NewsAPI
    params2 = {
        "apiKey": NEWS_API_KEY,
        "q": "india"
    }
    r2 = requests.get("https://newsapi.org/v2/everything", params=params2)
    data2 = r2.json()
    latest_news = data2.get("articles", [])

    #Trending news → NewsData.io
    params3 = {
        "apikey": NEWSDATA_KEY,
        "q": "india",
        "language": "en"
    }
    r3 = requests.get("https://newsdata.io/api/1/news", params=params3)
    data3 = r3.json()
    trending_news = data3.get("results", [])[:4]

    return render_template(
        "home.html",
        articles=articles,
        latest_news=latest_news,
        trending_news=trending_news
    )
# category news
@app.route("/category/<name>")
def category(name):


    if name == "all":
        return redirect(url_for("home"))
    params = {
        "apiKey": NEWS_API_KEY,
        "category": name,
        "language": "en"
    }

    response = requests.get("https://newsapi.org/v2/top-headlines", params=params)
    data = response.json()

    category_news = data.get("articles", [])

    return render_template("category.html", news=category_news, category=name)

# search news
@app.route("/search")
def search():
    query = request.args.get("q", "").strip()

    params = {
        "apiKey": NEWS_API_KEY,
        "q": query
    }

    r = requests.get("https://newsapi.org/v2/everything", params=params)
    data = r.json()

    results = data.get("articles", [])
    total_results = data.get("totalResults", len(results))

    return render_template(
        "search.html",
        news=results,
        query=query,
        shown_results=len(results),
        total_results=total_results
    )

# database storeing email and deleteing 
from sqlalchemy.exc import IntegrityError
from flask import redirect, url_for, request, flash

@app.route("/subscribe", methods=["POST"])
def subscribe():
    user_email = request.form.get("email")

    if not user_email:
        flash("Please enter an email.", "error")#tem
        return redirect(url_for("home"))

    # 🔍 Check if email already exists
    existing_user = User.query.filter_by(email=user_email).first()

    if existing_user:
        # Email exists → ask delete confirmation page
        return render_template("confirm_delete.html", email=user_email)

    # New email → save
    new_user = User(email=user_email)
    db.session.add(new_user)
    db.session.commit()

    flash("You're now subscribed to InfoStream!", "success")
    return redirect(url_for("home"))

@app.route("/delete_email", methods=["POST"])
def delete_email():
    user_email = request.form.get("email")

    user = User.query.filter_by(email=user_email).first()

    if user:
        db.session.delete(user)
        db.session.commit()
        flash("Subscription cancelled successfully.", "success")
    else:
        flash("Email not found.", "error")

    return redirect(url_for("home"))

def run_newsletter():
    send_daily_newsletter(app, User, NEWS_API_KEY, EMAIL, PASSWORD)

def start_scheduler():
    scheduler = BackgroundScheduler()

    scheduler.add_job(
        func=run_newsletter,
        trigger="cron",
        hour=5,
        minute=00
    )

    scheduler.start()


if __name__ == "__main__":
    start_scheduler()
    app.run(debug=True)
