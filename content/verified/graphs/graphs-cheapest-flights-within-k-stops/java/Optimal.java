import java.io.*;
import java.util.*;

public class Optimal {
    static int[][] matrix(String s) {
        String[] rows = s.split("\\|");
        int[][] m = new int[rows.length][];
        for (int r = 0; r < rows.length; r++) m[r] = ints(rows[r]);
        return m;
    }

    static int solve(int n, int[][] flights, int src, int dst, int k) {
        final int INF = 1000000000;
        int[] cur = new int[n];
        Arrays.fill(cur, INF);
        cur[src] = 0;
        for (int round = 0; round <= k; round++) {
            int[] nxt = cur.clone();
            for (int[] f : flights)
                if (cur[f[0]] != INF && cur[f[0]] + f[2] < nxt[f[1]]) nxt[f[1]] = cur[f[0]] + f[2];
            cur = nxt;
        }
        return cur[dst] == INF ? -1 : cur[dst];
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
