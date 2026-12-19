import java.io.*;
import java.util.*;

public class Brute {
    static int[][] matrix(String s) {
        String[] rows = s.split("\\|");
        int[][] m = new int[rows.length][];
        for (int r = 0; r < rows.length; r++) m[r] = ints(rows[r]);
        return m;
    }

    static boolean reach(int[][] h, int t) {
        int m = h.length, n = h[0].length;
        boolean[][] seen = new boolean[m][n];
        seen[0][0] = true;
        ArrayDeque<int[]> stack = new ArrayDeque<>();
        stack.push(new int[]{0, 0});
        int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        while (!stack.isEmpty()) {
            int[] p = stack.pop();
            for (int[] d : dirs) {
                int nr = p[0] + d[0], nc = p[1] + d[1];
                if (nr >= 0 && nr < m && nc >= 0 && nc < n && !seen[nr][nc]
                        && Math.abs(h[p[0]][p[1]] - h[nr][nc]) <= t) {
                    seen[nr][nc] = true;
                    stack.push(new int[]{nr, nc});
                }
            }
        }
        return seen[m - 1][n - 1];
    }

    static int solve(int[][] h) {
        int m = h.length, n = h[0].length;
        TreeSet<Integer> diffs = new TreeSet<>();
        diffs.add(0);
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++) {
                if (r + 1 < m) diffs.add(Math.abs(h[r][c] - h[r + 1][c]));
                if (c + 1 < n) diffs.add(Math.abs(h[r][c] - h[r][c + 1]));
            }
        for (int t : diffs) if (reach(h, t)) return t;
        return 0;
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
