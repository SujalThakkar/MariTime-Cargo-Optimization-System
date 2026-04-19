#ifndef CARGO_COMMON_H
#define CARGO_COMMON_H

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct {
    int id;
    char name[50];
    int weight;
    int profit;
    char priority[10];
    char port[50];
} CargoItem;

typedef struct {
    char to[50];
    int distance;
    int cost;
} Edge;

typedef struct {
    char name[50];
    Edge edges[10];
    int edge_count;
} Port;

// Function signatures
void run_knapsack(CargoItem items[], int n, int capacity);
void run_dijkstra(char* source, char* destination);
void run_greedy(CargoItem items[], int n, int capacity);

#endif
