import java.io.*;
import java.util.*;

public class Brute {
    static int[][] matrix(String s) {
        String[] rows = s.split("\\|");
        int[][] m = new int[rows.length][];
        for (int r = 0; r < rows.length; r++) m[r] = ints(rows[r]);
        return m;
    }

    static int solve(int n, int[][] flights, int src, int dst, int k) {
        long best = Long.MAX_VALUE;
        int[][] adjList = flights;
        best = dfs(adjList, n, src, dst, k, 0, 0, best);
        return best == Long.MAX_VALUE ? -1 : (int) best;
    }

    static long dfs(int[][] flights, int n, int v, int dst, int k, long cost, int used, long best) {
        if (v == dst) return Math.min(best, cost);
        if (used == k + 1) return best;
        for (int[] f : flights)
            if (f[0] == v) best = dfs(flights, n, f[1], dst, k, cost + f[2], used + 1, best);
        return best;
    }

    static int[] ints(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0];
        String[] p = s.split(",");
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i].trim());
        return a;
    }

    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] f = line.split(";", -1);
            out.append(String.valueOf(solve(Integer.parseInt(f[0].trim()), matrix(f[1]), Integer.parseInt(f[2].trim()), Integer.parseInt(f[3].trim()), Integer.parseInt(f[4].trim())))).append('\n');
        }
        System.out.print(out);
    }
}
