from tools.flight_tool import search_flights
from tools.travily_tool import tavily_search


# res = search_flights("Plan a 7 days Nepal trip from delhi")
# print(res)

res = tavily_search("Best hotels in delhi")
print(res)