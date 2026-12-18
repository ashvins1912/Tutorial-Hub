import java.io.*;
import java.util.*;

public class Optimal {
    static int[][] matrix(String s) {
        String[] rows = s.split("\\|");
        int[][] m = new int[rows.length][];
        for (int r = 0; r < rows.length; r++) m[r] = ints(rows[r]);
        return m;
    }

    static int solve(int[][] matrix, int k) {
        int m = matrix.length, n = matrix[0].length;
        if (k < 1 || k > m * n) return -1;
        PriorityQueue<int[]> pq = new PriorityQueue<>((x, y) -> x[0] - y[0]);
        for (int r = 0; r < m; r++) pq.add(new int[]{matrix[r][0], r, 0});
        for (int i = 0; i < k - 1; i++) {
            int[] t = pq.poll();
            if (t[2] + 1 < n) pq.add(new int[]{matrix[t[1]][t[2] + 1], t[1], t[2] + 1});
        }
        return pq.peek()[0];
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
            out.append(String.valueOf(solve(matrix(f[0]), Integer.parseInt(f[1].trim())))).append('\n');
        }
        System.out.print(out);
    }
}
