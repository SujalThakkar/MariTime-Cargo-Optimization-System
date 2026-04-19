#include "cargo_common.h"

void run_knapsack(CargoItem items[], int n, int capacity) {
    int i, w;
    int **dp = (int **)malloc((n + 1) * sizeof(int *));
    for (i = 0; i <= n; i++)
        dp[i] = (int *)malloc((capacity + 1) * sizeof(int));

    for (i = 0; i <= n; i++) {
        for (w = 0; w <= capacity; w++) {
            if (i == 0 || w == 0)
                dp[i][w] = 0;
            else if (items[i - 1].weight <= w) {
                int incl = items[i - 1].profit + dp[i - 1][w - items[i - 1].weight];
                int excl = dp[i - 1][w];
                dp[i][w] = (incl > excl) ? incl : excl;
            } else
                dp[i][w] = dp[i - 1][w];
        }
    }

    // Output JSON for the bridge
    printf("{\"maxProfit\": %d, \"selected\": [", dp[n][capacity]);
    
    int res = dp[n][capacity];
    w = capacity;
    int first = 1;
    for (i = n; i > 0 && res > 0; i--) {
        if (res == dp[i - 1][w])
            continue;
        else {
            if (!first) printf(", ");
            printf("{\"id\": %d, \"name\": \"%s\"}", items[i - 1].id, items[i - 1].name);
            res = res - items[i - 1].profit;
            w = w - items[i - 1].weight;
            first = 0;
        }
    }
    printf("]}");

    for (i = 0; i <= n; i++) free(dp[i]);
    free(dp);
}
