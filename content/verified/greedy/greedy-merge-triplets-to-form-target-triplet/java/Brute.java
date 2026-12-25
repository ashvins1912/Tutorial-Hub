import java.io.*;
import java.util.*;

public class Brute {
    static boolean solve(int[][] triplets, int[] target) {
        int tx = target[0], ty = target[1], tz = target[2];
        Set<String> states = new HashSet<>();
        for (int[] t : triplets) {
            if (t[0] > tx || t[1] > ty || t[2] > tz) continue;
            List<int[]> add = new ArrayList<>();
            add.add(new int[]{t[0], t[1], t[2]});
            for (String s : states) {
                int[] p = ints(s);
                add.add(new int[]{Math.max(p[0], t[0]), Math.max(p[1], t[1]), Math.max(p[2], t[2])});
            }
            for (int[] q : add) states.add(q[0] + "," + q[1] + "," + q[2]);
        }
        return states.contains(tx + "," + ty + "," + tz);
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
            out.append(String.valueOf(solve(matrix(f[0]), ints(f[1])))).append('\n');
        }
        System.out.print(out);
    }
}
