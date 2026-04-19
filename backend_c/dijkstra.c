#include "cargo_common.h"
#include <limits.h>

#define MAX_PORTS 10

typedef struct {
    char name[50];
} PortNode;

void run_dijkstra(char* source, char* destination) {
    // Hardcoded graph matching the JS version for consistency
    PortNode nodes[6] = {{"Mumbai"}, {"Dubai"}, {"Singapore"}, {"Rotterdam"}, {"New York"}, {"Shanghai"}};
    int dist[6][6];
    for(int i=0; i<6; i++) for(int j=0; j<6; j++) dist[i][j] = 0;

    // Distances
    dist[0][1] = 1200; dist[0][2] = 3900; // Mumbai -> Dubai, Singapore
    dist[1][0] = 1200; dist[1][2] = 3500; dist[1][3] = 6200; // Dubai -> ...
    dist[2][0] = 3900; dist[2][1] = 3500; dist[2][5] = 2600; dist[2][3] = 8400; // Singapore -> ...
    dist[3][1] = 6200; dist[3][2] = 8400; dist[3][4] = 5700; // Rotterdam -> ...
    dist[4][3] = 5700; dist[4][5] = 10200; // NY -> ...
    dist[5][2] = 2600; dist[5][4] = 10200; // Shanghai -> ...

    int src_idx = -1, dst_idx = -1;
    for(int i=0; i<6; i++) {
        if(strcmp(nodes[i].name, source) == 0) src_idx = i;
        if(strcmp(nodes[i].name, destination) == 0) dst_idx = i;
    }

    if(src_idx == -1 || dst_idx == -1) {
        printf("{\"error\": \"Port not found\"}");
        return;
    }

    int d[6], visited[6], prev[6];
    for(int i=0; i<6; i++) { d[i] = INT_MAX; visited[i] = 0; prev[i] = -1; }
    d[src_idx] = 0;

    for (int count = 0; count < 6 - 1; count++) {
        int u = -1, min = INT_MAX;
        for (int v = 0; v < 6; v++)
            if (!visited[v] && d[v] <= min) { min = d[v]; u = v; }
        
        if(u == -1) break;
        visited[u] = 1;

        for (int v = 0; v < 6; v++)
            if (!visited[v] && dist[u][v] && d[u] != INT_MAX && d[u] + dist[u][v] < d[v]) {
                d[v] = d[u] + dist[u][v];
                prev[v] = u;
            }
    }

    // Path reconstruction
    printf("{\"distance\": %d, \"path\": [", d[dst_idx]);
    int path[6], p_count = 0, curr = dst_idx;
    while(curr != -1) {
        path[p_count++] = curr;
        curr = prev[curr];
    }
    for(int i=p_count-1; i>=0; i--) {
        printf("\"%s\"%s", nodes[path[i]].name, i==0 ? "" : ", ");
    }
    printf("]}");
}
