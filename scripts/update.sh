#!/bin/sh

echo "[*] Execute update script"

# Use Guest cookie
# ACMICPCTW=$(python scripts/getGuestCookie.py)
ACMICPCTW=$(curl --silent -X POST --data "login=guest&passwd=guest" --output /dev/null --insecure --cookie-jar - https://gpe3.acm-icpc.tw/checkpasswd.php | tail -n 2 | head -n 1 | awk '{print $7}')
echo "Get cookie" $ACMICPCTW

# Crawler.py
echo "[*] Execute crawler.py"
uv run --project scripts python scripts/crawler.py -c $ACMICPCTW -s 2018 -f web/public/exams.json

# genProblems.py
echo "[*] Execute genProblems.py"
uv run --project scripts python scripts/genProblems.py --no-net -f web/public/exams.json -o web/public/problems.json

# getCategory.py
echo "[*] Execute genCategory.py"
uv run --project scripts python scripts/genCategory.py -ef web/public/exams.json -pf web/public/problems.json

echo "[*] Execute genQuestionSnapshot.py"
uv run --project scripts python scripts/genQuestionSnapshot.py -f web/public/exams.json -o web/public/question_snapshots --frontend_assets_path /question_snapshots

# Commit & push file
echo -n "Push to gitub repo (y/n)? "  # make some check
read answer
if [ "$answer" != "${answer#[Yy]}" ] ;then
    git add .
    git commit -m "Update data at `date '+%b %d  %H:%M'`"
    git push
    echo "Success"
else
    echo "Abort Git Push"
fi
