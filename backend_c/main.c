#include "cargo_common.h"

int main(int argc, char *argv[]) {
    if (argc < 2) {
        printf("{\"error\": \"No algorithm specified\"}");
        return 1;
    }

    if (strcmp(argv[1], "knapsack") == 0) {
        // Example parsing: capacity followed by items
        // In a real bridge, we'd use a JSON parser (like cJSON), 
        // but for simplicity we'll take simple args or hardcoded demo data.
        int capacity = atoi(argv[2]);
        CargoItem items[] = {
            {1, "Electronics", 120, 800, "High", "Singapore"},
            {2, "Textiles", 200, 400, "Medium", "Dubai"},
            {3, "Machinery", 350, 1200, "High", "Rotterdam"}
        };
        run_knapsack(items, 3, capacity);
    } 
    else if (strcmp(argv[1], "dijkstra") == 0) {
        if (argc < 4) {
            printf("{\"error\": \"Source and Destination required\"}");
            return 1;
        }
        run_dijkstra(argv[2], argv[3]);
    }
    else {
        printf("{\"error\": \"Unknown algorithm\"}");
    }

    return 0;
}
