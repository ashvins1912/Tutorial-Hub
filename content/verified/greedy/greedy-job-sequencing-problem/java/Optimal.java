import java.io.*;
import java.util.*;

public class Optimal {
    static int find(int[] parent, int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    }
    static int solve(int[][] jobs) {
        if (jobs.length == 0) return 0;
        int maxD = 0;
        for (int[] j : jobs) maxD = Math.max(maxD, j[0]);
        int[] parent = new int[maxD + 1];
        for (int i = 0; i <= maxD; i++) parent[i] = i;
        int[][] sorted = jobs.clone();
        Arrays.sort(sorted, (a, b) -> Integer.compare(b[1], a[1]));
        int total = 0;
        for (int[] j : sorted) {
            int slot = find(parent, j[0]);
            if (slot > 0) { total += j[1]; parent[slot] = find(parent, slot - 1); }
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
