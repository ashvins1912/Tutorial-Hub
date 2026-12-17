import java.io.*;

public class Optimal {
    static int[][] solve(int[][] matrix) {
        int m = matrix.length, n = matrix[0].length;
        boolean[] zeroRows = new boolean[m], zeroCols = new boolean[n];
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                if (matrix[i][j] == 0) { zeroRows[i] = true; zeroCols[j] = true; }
        int[][] out = new int[m][];
        for (int i = 0; i < m; i++) out[i] = matrix[i].clone();
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                if (zeroRows[i] || zeroCols[j]) out[i][j] = 0;
        return out;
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

    static int[][] matrix(String s) {
        String[] rows = s.split("\\|");
        int[][] m = new int[rows.length][];
        for (int r = 0; r < rows.length; r++) m[r] = ints(rows[r]);
        return m;
    }

    static String formatMatrix(int[][] m) {
        StringBuilder sb = new StringBuilder();
        for (int r = 0; r < m.length; r++) {
            if (r > 0) sb.append('|');
            sb.append(format(m[r]));
        }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) out.append(formatMatrix(solve(matrix(line.split(";", -1)[0])))).append('\n');
        System.out.print(out);
    }
}
