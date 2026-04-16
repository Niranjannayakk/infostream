import requests
import smtplib
from email.mime.text import MIMEText

def send_daily_newsletter(app, User, NEWS_API_KEY, EMAIL, PASSWORD):

    with app.app_context():
        users = User.query.all()

        if not users:
            print("No subscribers found.")
            return

        # fetch news
        params = {
            "apiKey": NEWS_API_KEY,
            "q":'india'
        }

        r = requests.get("https://newsapi.org/v2/top-headlines", params=params)
        data = r.json()
        articles = data.get("articles", [])
        

        # build email
        content = "Good Morning ☀️\n\nToday's Top News:\n\n"

        for a in articles:
            title = a.get("title", "No title")
            url = a.get("url", "#")
            content += f"• {title}\n{url}\n\n"

        # send emails
        for user in users:
            try:
                msg = MIMEText(content)
                msg["Subject"] = "📰 InfoStream Daily Newsletter"
                msg["From"] = EMAIL
                msg["To"] = user.email

                with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
                    server.login(EMAIL, PASSWORD)
                    server.send_message(msg)

                print(f"✅ Sent to {user.email}")

            except Exception as e:
                print(f"❌ Failed for {user.email}: {e}")