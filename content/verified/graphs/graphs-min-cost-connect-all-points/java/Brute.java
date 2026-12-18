import java.io.*;
import java.util.*;

public class Brute {
    static int[][] matrix(String s) {
        String[] rows = s.split("\\|");
        int[][] m = new int[rows.length][];
        for (int r = 0; r < rows.length; r++) m[r] = ints(rows[r]);
        return m;
    }

    static int solve(int[][] pts) {
        int n = pts.length;
        if (n <= 1) return 0;
        int INF = Integer.MAX_VALUE;
        boolean[] in = new boolean[n];
        int[] best = new int[n];
        Arrays.fill(best, INF);
        best[0] = 0;
        int total = 0;
        for (int it = 0; it < n; it++) {
            int v = -1;
            for (int i = 0; i < n; i++) if (!in[i] && (v == -1 || best[i] < best[v])) v = i;
            in[v] = true;
            total += best[v];
            for (int w = 0; w < n; w++)
                if (!in[w]) {
                    int d = Math.abs(pts[v][0] - pts[w][0]) + Math.abs(pts[v][1] - pts[w][1]);
                    best[w] = Math.min(best[w], d);
                }
        }
        return total;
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
            out.append(String.valueOf(solve(matrix(f[0])))).append('\n');
        }
        System.out.print(out);
    }
}
