import java.io.*;
import java.util.*;

public class Brute {
    static int[][] matrix(String s) {
        String[] rows = s.split("\\|");
        int[][] m = new int[rows.length][];
        for (int r = 0; r < rows.length; r++) m[r] = ints(rows[r]);
        return m;
    }

    static int solve(int[][] times, int n, int k) {
        int INF = 1000000000;
        int[] d = new int[n + 1];
        Arrays.fill(d, INF);
        d[k] = 0;
        for (int it = 0; it < n; it++)
            for (int[] e : times)
                if (d[e[0]] != INF && d[e[0]] + e[2] < d[e[1]]) d[e[1]] = d[e[0]] + e[2];
        int ans = 0;
        for (int v = 1; v <= n; v++) {
            if (d[v] == INF) return -1;
            ans = Math.max(ans, d[v]);
        }
        return ans;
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
            out.append(String.valueOf(solve(matrix(f[0]), Integer.parseInt(f[1].trim()), Integer.parseInt(f[2].trim())))).append('\n');
        }
        System.out.print(out);
    }
}
