import java.io.*;
import java.util.*;

public class Brute {
    static int[][] solve(int[][] intervals) {
        if (intervals.length == 0) return new int[0][0];
        int lo = Integer.MAX_VALUE, hi = Integer.MIN_VALUE;
        for (int[] iv : intervals) { lo = Math.min(lo, iv[0]); hi = Math.max(hi, iv[1]); }
        boolean[] busy = new boolean[hi - lo];
        for (int[] iv : intervals) for (int t = iv[0]; t < iv[1]; t++) busy[t - lo] = true;
        List<int[]> out = new ArrayList<>();
        for (int i = 0; i < busy.length; ) {
            if (!busy[i]) {
                int j = i;
                while (j < busy.length && !busy[j]) j++;
                out.add(new int[]{lo + i, lo + j});
                i = j;
            } else i++;
        }
        return out.toArray(new int[0][]);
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
        for (int i = 0; i < m.length; i++) { if (i > 0) sb.append('|'); sb.append(format(m[i])); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] f = line.split(";", -1);
            out.append(formatMatrix(solve(matrix(f[0])))).append('\n');
        }
        System.out.print(out);
    }
}
