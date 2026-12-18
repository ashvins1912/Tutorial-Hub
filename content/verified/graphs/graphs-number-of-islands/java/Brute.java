import java.io.*;
import java.util.*;

public class Brute {
    static int[][] matrix(String s) {
        String[] rows = s.split("\\|");
        int[][] m = new int[rows.length][];
        for (int r = 0; r < rows.length; r++) m[r] = ints(rows[r]);
        return m;
    }

    static int solve(int[][] grid) {
        int m = grid.length, n = grid[0].length, count = 0;
        boolean[][] seen = new boolean[m][n];
        int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++)
                if (grid[r][c] == 1 && !seen[r][c]) {
                    count++;
                    seen[r][c] = true;
                    ArrayDeque<int[]> q = new ArrayDeque<>();
                    q.add(new int[]{r, c});
                    while (!q.isEmpty()) {
                        int[] p = q.poll();
                        for (int[] d : dirs) {
                            int nr = p[0] + d[0], nc = p[1] + d[1];
                            if (nr >= 0 && nr < m && nc >= 0 && nc < n && grid[nr][nc] == 1 && !seen[nr][nc]) {
                                seen[nr][nc] = true;
                                q.add(new int[]{nr, nc});
                            }
                        }
                    }
                }
        return count;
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
