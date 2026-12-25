# Chạy một tệp SQL trên SQLite trong bộ nhớ, in kết quả của từng câu SELECT, mỗi dòng một hàng.
import sqlite3
import sys

db = sqlite3.connect(":memory:", isolation_level=None)
statement = ""
for line in open(sys.argv[1], encoding="utf-8"):
    statement += line
    if sqlite3.complete_statement(statement):
        for row in db.execute(statement):
            print(" | ".join("NULL" if v is None else str(v) for v in row))
        statement = ""
if statement.strip():
    db.execute(statement)
