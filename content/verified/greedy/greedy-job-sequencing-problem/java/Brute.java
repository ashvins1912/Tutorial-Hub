import java.io.*;
import java.util.*;

public class Brute {
    static int best;
    static void dfs(int[][] jobs, boolean[] used, int i, int total) {
        if (i == jobs.length) { if (total > best) best = total; return; }
        dfs(jobs, used, i + 1, total);
        for (int s = 1; s <= jobs[i][0]; s++) {
            if (!used[s]) {
                used[s] = true;
                dfs(jobs, used, i + 1, total + jobs[i][1]);
                used[s] = false;
            }
        }
    }
    static int solve(int[][] jobs) {
        int maxD = 0;
        for (int[] j : jobs) maxD = Math.max(maxD, j[0]);
        best = 0;
        dfs(jobs, new boolean[maxD + 1], 0, 0);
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

    static int[][] matrix(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0][0];
        String[] rows = s.split("\\|", -1);
        int[][] m = new int[rows.length][];
        for (int i = 0; i < rows.length; i++) m[i] = ints(rows[i]);
        return m;
    }

    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }

    static String formatMatrix(int[][] m) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < m.length; i++) {
            if (i > 0) sb.append('|');
            sb.append(format(m[i]));
        }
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
